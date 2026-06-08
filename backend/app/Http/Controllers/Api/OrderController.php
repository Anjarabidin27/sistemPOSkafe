<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Table;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class OrderController extends Controller
{
    // ─── LIST ORDERS ─────────────────────────────────────────────────────────

    public function index(Request $request): JsonResponse
    {
        $query = Order::where('merchant_id', $request->user()->merchant_id)
            ->with(['items', 'payment', 'table', 'customer', 'kasir'])
            ->latest();

        // Filter untuk antrean aktif (POS)
        if ($request->boolean('active_only')) {
            $query->whereNotIn('status', ['completed', 'cancelled']);
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->search) {
            $s = $request->search;
            $query->where(function($q) use ($s) {
                $q->where('order_number', 'like', "%$s%")
                  ->orWhereHas('customer', fn($cq) => $cq->where('name', 'like', "%$s%"))
                  ->orWhereHas('table', fn($tq) => $tq->where('table_number', 'like', "%$s%"));
            });
        }

        $orders = $query->paginate($request->integer('per_page', 20));
        return response()->json($orders);
    }

    // ─── CREATE ORDER ─────────────────────────────────────────────────────────

    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'table_id'     => 'nullable|uuid|exists:tables,id',
            'outlet_id'    => 'nullable|uuid|exists:outlets,id', // Owner bisa pilih outlet
            'order_type'   => 'required|in:dine_in,takeaway',
            'items'        => 'required|array|min:1',
            'items.*.menu_item_id' => 'required|uuid|exists:menu_items,id',
            'items.*.quantity'     => 'required|integer|min:1',
            'items.*.notes'        => 'nullable|string',
            'notes'        => 'nullable|string',
            'customer_id'  => 'nullable|uuid|exists:customers,id',
            'voucher_code' => 'nullable|string',
            'points_redeemed' => 'nullable|integer|min:0',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        DB::beginTransaction();
        try {
            $user = $request->user();
            $merchantId = $user->merchant_id ?? $request->merchant_id;
            
            // Tentukan Outlet ID
            $outletId = $request->outlet_id 
                        ?? $user?->outlet_id 
                        ?? \App\Models\Outlet::where('merchant_id', $merchantId)->where('is_primary', true)->value('id');

            $subtotal = 0;
            $orderItemsData = [];

            foreach ($request->items as $item) {
                $menuItem = MenuItem::where('merchant_id', $merchantId)
                    ->where('is_available', true)
                    ->findOrFail($item['menu_item_id']);

                $itemSubtotal = $menuItem->price * $item['quantity'];
                $subtotal += $itemSubtotal;

                $orderItemsData[] = [
                    'menu_item_id'       => $menuItem->id,
                    'item_name_snapshot' => $menuItem->name,
                    'item_price_snapshot'=> $menuItem->price,
                    'quantity'           => $item['quantity'],
                    'notes'              => $item['notes'] ?? null,
                    'subtotal'           => $itemSubtotal,
                ];
            }

            // 1. Hitung Diskon Voucher
            $discountVoucher = 0;
            $promotionId = null;
            if ($request->voucher_code) {
                $promo = \App\Models\Promotion::where('merchant_id', $merchantId)
                    ->where('code', $request->voucher_code)
                    ->first();
                
                if ($promo && $promo->isCurrentlyActive()) {
                    $discountVoucher = $promo->calculateDiscount($subtotal);
                    $promotionId = $promo->id;
                }
            }

            // 2. Hitung Diskon Poin (Loyalty)
            $discountPoints = 0;
            $pointsRedeemed = 0;
            if ($request->customer_id && $request->points_redeemed > 0) {
                $customer = \App\Models\Customer::where('merchant_id', $merchantId)->findOrFail($request->customer_id);
                $pointsRedeemed = min($customer->points_balance, (int)$request->points_redeemed);
                
                // Rasio 1 point = Rp 1 (bisa diatur nanti)
                $discountPoints = (float) $pointsRedeemed; 
            }

            $totalDiscount = min($subtotal, $discountVoucher + $discountPoints);

            $merchant = \App\Models\Merchant::findOrFail($merchantId);
            $taxRate = $merchant->is_tax_enabled ? (($merchant->tax_rate ?? 0) / 100) : 0;
            $serviceRate = $merchant->is_service_charge_enabled ? (($merchant->service_charge_rate ?? 0) / 100) : 0;

            $afterDiscount = max(0, $subtotal - $totalDiscount);
            $serviceChargeAmount = $afterDiscount * $serviceRate;
            $taxAmount = ($afterDiscount + $serviceChargeAmount) * $taxRate;
            $grandTotal = $afterDiscount + $serviceChargeAmount + $taxAmount;

            $order = Order::create([
                'merchant_id'           => $merchantId,
                'outlet_id'             => $outletId,
                'table_id'              => $request->table_id,
                'customer_id'           => $request->customer_id,
                'kasir_id'              => $user?->role === 'kasir' ? $user->id : null,
                'order_number'          => Order::generateOrderNumber(),
                'order_type'            => $request->order_type,
                'status'                => 'created',
                'subtotal'              => $subtotal,
                'discount_amount'       => $totalDiscount,
                'tax_amount'            => $taxAmount,
                'service_charge_amount' => $serviceChargeAmount,
                'grand_total'           => $grandTotal,
                'promotion_id'          => $promotionId,
                'points_redeemed'       => $pointsRedeemed,
                'notes'                 => $request->notes,
            ]);

            foreach ($orderItemsData as &$oid) {
                $oid['order_id'] = $order->id;
            }
            OrderItem::insert(array_map(fn($i) => [
                ...$i,
                'id' => (string) \Illuminate\Support\Str::uuid(),
                'created_at' => now(),
                'updated_at' => now(),
            ], $orderItemsData));

            DB::commit();
            return response()->json(['order' => $order->load(['items', 'table', 'customer'])], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal membuat pesanan.', 'error' => $e->getMessage()], 500);
        }
    }

    // ─── SHOW ORDER ───────────────────────────────────────────────────────────

    public function show(Request $request, string $id): JsonResponse
    {
        $order = Order::where('id', $id)
            ->with(['items', 'payment', 'table', 'customer', 'kasir', 'promotion', 'merchant:id,name,brand_color,bank_name,bank_account_no,bank_account_name,is_transfer_enabled'])
            ->firstOrFail();
        return response()->json(['order' => $order]);
    }

    // ─── UPDATE STATUS ────────────────────────────────────────────────────────

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'status' => 'required|in:confirmed,preparing,ready,completed,cancelled',
            'cancellation_reason' => 'required_if:status,cancelled|nullable|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $order = Order::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $oldStatus = $order->status;

        $validTransitions = [
            'created'   => ['confirmed', 'cancelled'],
            'confirmed' => ['preparing', 'cancelled'],
            'preparing' => ['ready'],
            'ready'     => ['completed'],
            'completed' => [],
            'cancelled' => [],
        ];

        if (!in_array($request->status, $validTransitions[$order->status] ?? [])) {
            return response()->json([
                'message' => "Tidak bisa ubah status dari '{$order->status}' ke '{$request->status}'."
            ], 422);
        }

        DB::beginTransaction();
        try {
            $order->update([
                'status' => $request->status,
                'cancellation_reason' => $request->cancellation_reason,
            ]);

            // Jika Selesai, proses Poin dan Stok
            if ($request->status === 'completed' && $oldStatus !== 'completed') {
                
                // 1. Update statistik customer & Loyalitas
                if ($order->customer_id) {
                    $customer = $order->customer;
                    $customer->increment('total_orders');
                    $customer->increment('total_spend', (float)$order->grand_total);
                    $customer->update(['last_visit_at' => now()]);

                    // A. Potong Poin yang di-redeem (jika ada)
                    if ($order->points_redeemed > 0) {
                        $customer->decrement('points_balance', $order->points_redeemed);
                        \App\Models\LoyaltyLog::create([
                            'merchant_id'  => $order->merchant_id,
                            'customer_id'  => $customer->id,
                            'order_id'     => $order->id,
                            'type'         => 'redeem',
                            'points'       => $order->points_redeemed,
                            'balance_after'=> $customer->points_balance,
                            'description'  => "Penukaran poin untuk pesanan #{$order->order_number}",
                        ]);
                    }

                    // B. Reward Poin: Contoh 1 poin per 1000 IDR dari Grand Total
                    $earnedPoints = (int) floor((float)$order->grand_total / 1000);
                    if ($earnedPoints > 0) {
                        $customer->increment('points_balance', $earnedPoints);
                        \App\Models\LoyaltyLog::create([
                            'merchant_id'  => $order->merchant_id,
                            'customer_id'  => $customer->id,
                            'order_id'     => $order->id,
                            'type'         => 'earn',
                            'points'       => $earnedPoints,
                            'balance_after'=> $customer->points_balance,
                            'description'  => "Poin dari pesanan #{$order->order_number}",
                        ]);
                    }
                }

                // 2. Potong Stok Inventori
                foreach ($order->items as $item) {
                    $menuItem = MenuItem::find($item->menu_item_id);
                    if ($menuItem && $menuItem->track_stock) {
                        $oldQty = $menuItem->stock_quantity;
                        $menuItem->decrement('stock_quantity', $item->quantity);
                        
                        \App\Models\InventoryLog::create([
                            'merchant_id'  => $order->merchant_id,
                            'outlet_id'    => $order->outlet_id, // Penting!
                            'menu_item_id' => $menuItem->id,
                            'user_id'      => $request->user()->id,
                            'type'         => 'sale',
                            'quantity'     => $item->quantity,
                            'stock_after'  => $menuItem->stock_quantity,
                            'reference_type' => 'order',
                            'reference_id'   => $order->id,
                            'note'           => "Penjualan #{$order->order_number}",
                        ]);
                    }
                }
            }

            DB::commit();
            return response()->json([
                'message' => 'Order status updated.',
                'order'   => $order->fresh(['items', 'customer', 'payment'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal update status.', 'error' => $e->getMessage()], 500);
        }
    }

    // ─── REDEEM POINTS ───────────────────────────────────────────────────────

    public function redeemPoints(Request $request, string $id): JsonResponse
    {
        $order = Order::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        if (!$order->customer_id) return response()->json(['message' => 'Pesanan ini tidak memiliki data pelanggan.'], 400);

        $customer = $order->customer;
        $v = Validator::make($request->all(), [
            'points' => "required|integer|min:1|max:{$customer->points_balance}",
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        // Misal 1 point = Rp 1. Bisa disesuaikan sesuai kebutuhan merchant.
        $discountValue = (float)$request->points;

        // Jangan biarkan diskon melebihi subtotal
        if ($discountValue > $order->subtotal) {
            $discountValue = (float)$order->subtotal;
            $pointsToRedeem = (int)$discountValue; // 1:1 ratio
        } else {
            $pointsToRedeem = (int)$request->points;
        }

        $order->update([
            'discount_amount' => $discountValue,
            'points_redeemed' => $pointsToRedeem,
            'grand_total'     => max(0, ($order->subtotal + $order->tax_amount) - $discountValue)
        ]);

        return response()->json([
            'message' => "Poin berhasil ditukarkan menjadi diskon " . number_format($discountValue, 0, ',', '.'),
            'order'   => $order
        ]);
    }

    // ─── PUBLIC: Order via QR (customer) ─────────────────────────────────────

    public function customerOrder(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'merchant_slug'  => 'required|string|exists:merchants,slug',
            'table_token'    => 'required|string|exists:tables,qr_token',
            'customer_token' => 'nullable|string',   // Optional: guest checkout allowed
            'items'          => 'required|array|min:1',
            'items.*.menu_item_id' => 'required|uuid',
            'items.*.quantity'     => 'required|integer|min:1',
            'items.*.notes'        => 'nullable|string',
            'order_type'     => 'nullable|in:dine_in,takeaway',
            'payment_method' => 'nullable|in:cashier,qris,transfer,cash_at_counter',
            'voucher_code'   => 'nullable|string',
            'points_redeemed'=> 'nullable|integer|min:0',
            'notes'          => 'nullable|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        // Resolve merchant by slug
        $merchant = \App\Models\Merchant::where('slug', $request->merchant_slug)->firstOrFail();
        $merchantId = $merchant->id;

        // Resolve customer (optional for guests)
        $customerId = null;
        if ($request->customer_token) {
            try {
                [$customerId] = explode('|', decrypt($request->customer_token));
            } catch (\Exception $e) {
                $customerId = null; // treat as guest if token invalid
            }
        }

        $table = Table::where('qr_token', $request->table_token)->firstOrFail();
        $request->merge([
            'table_id'    => $table->id,
            'outlet_id'   => $table->outlet_id,
            'order_type'  => $request->order_type ?? 'dine_in',
            'customer_id' => $customerId,
            'merchant_id' => $merchantId,
        ]);

        return $this->store($request);
    }

    // ─── Public: Status pesanan untuk customer ────────────────────────────────

    public function publicStatus(string $orderId): JsonResponse
    {
        $order = Order::with([
            'items',
            'table',
            'payment',
            'merchant:id,name,brand_color,slug,bank_name,bank_account_no,bank_account_name,is_transfer_enabled',
        ])->findOrFail($orderId);

        return response()->json(['order' => $order]);
    }

    // ─── Public: Rating dari customer setelah pesanan selesai ─────────────────

    public function submitRating(Request $request, string $orderId): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'rating' => 'required|integer|min:1|max:5',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $order = Order::findOrFail($orderId);

        // Hanya bisa rating order yang sudah selesai
        if ($order->status !== 'completed') {
            return response()->json(['message' => 'Hanya pesanan selesai yang bisa diberi rating.'], 422);
        }

        $order->update(['rating' => $request->rating]);

        return response()->json([
            'message' => 'Terima kasih atas penilaianmu!',
            'rating'  => $request->rating,
        ]);
    }
}
