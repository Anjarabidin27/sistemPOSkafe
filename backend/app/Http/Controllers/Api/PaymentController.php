<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    // ─── PROSES PEMBAYARAN TUNAI ─────────────────────────────────────────────

    public function processCash(Request $request, string $orderId): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'cash_received' => 'required|numeric|min:0',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $order = Order::where('merchant_id', $request->user()->merchant_id)
            ->whereIn('status', ['created', 'confirmed'])
            ->findOrFail($orderId);

        if ($request->cash_received < $order->grand_total) {
            return response()->json(['message' => 'Uang yang diterima kurang dari total pesanan.'], 422);
        }

        $change = $request->cash_received - $order->grand_total;

        $payment = Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'method'        => 'cash',
                'status'        => 'completed',
                'amount'        => $order->grand_total,
                'cash_received' => $request->cash_received,
                'change_amount' => $change,
                'paid_at'       => now(),
            ]
        );

        $order->update(['status' => 'completed']);

        // Catat ke log laci kasir JIKA ada shift aktif
        $activeShift = \App\Models\CashRegister::where('user_id', $request->user()->id)
            ->where('status', 'open')->first();
        if ($activeShift) {
            $activeShift->logs()->create([
                'user_id' => $request->user()->id,
                'order_id' => $order->id,
                'transaction_type' => 'sale',
                'amount' => $order->grand_total,
                'payment_method' => 'cash',
                'notes' => 'Pembayaran pesanan #' . $order->order_number,
            ]);
        }

        return response()->json([
            'message'      => 'Pembayaran tunai berhasil.',
            'payment'      => $payment,
            'change'       => $change,
            'order'        => $order->fresh(['items']),
        ]);
    }

    // ─── PROSES PEMBAYARAN QRIS (kasir/owner — auth required) ────────────────

    public function initiateQris(Request $request, string $orderId): JsonResponse
    {
        $merchantId = $request->user()?->merchant_id;

        $order = Order::where('merchant_id', $merchantId)
            ->whereIn('status', ['created', 'confirmed'])
            ->findOrFail($orderId);

        return $this->generateQrisPayment($order);
    }

    // ─── PROSES PEMBAYARAN QRIS (public — customer self-pay) ─────────────────

    public function publicInitiateQris(Request $request, string $orderId): JsonResponse
    {
        // Customer tidak butuh auth, cukup order ID yang valid
        $order = Order::whereIn('status', ['created', 'confirmed'])
            ->findOrFail($orderId);

        return $this->generateQrisPayment($order);
    }

    private function generateQrisPayment(Order $order): JsonResponse
    {
        $merchant = \App\Models\Merchant::find($order->merchant_id);
        
        if ($merchant && $merchant->qris_image_url) {
            $qrUrl = $merchant->qris_image_url;
        } else {
            // Mock QRIS URL — ganti dengan Midtrans/Xendit di produksi
            $qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=SMARTPOS-{$order->order_number}-{$order->grand_total}";
        }
        $expiresAt = now()->addMinutes(15);

        $payment = Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'method'            => 'qris',
                'status'            => 'pending',
                'amount'            => $order->grand_total,
                'gateway_qr_url'    => $qrUrl,
                'gateway_reference' => 'MOCK-' . strtoupper(uniqid()),
                'expires_at'        => $expiresAt,
            ]
        );

        return response()->json([
            'payment'    => $payment,
            'qr_url'     => $qrUrl,
            'expires_at' => $expiresAt,
            'amount'     => $order->grand_total,
        ]);
    }

    // ─── CEK STATUS QRIS (POLLING) ────────────────────────────────────────────

    public function checkQrisStatus(string $orderId): JsonResponse
    {
        $order = Order::with('payment')->findOrFail($orderId);
        $payment = $order->payment;

        if (!$payment) return response()->json(['status' => 'no_payment'], 404);

        // Cek apakah sudah expired
        if ($payment->isExpired() && $payment->status === 'pending') {
            $payment->update(['status' => 'expired']);
            $order->update(['status' => 'cancelled', 'cancellation_reason' => 'Pembayaran QRIS kedaluwarsa']);
        }

        return response()->json([
            'payment_status' => $payment->status,
            'order_status'   => $order->fresh()->status,
            'paid_at'        => $payment->paid_at,
        ]);
    }

    // ─── WEBHOOK QRIS (Midtrans/Xendit callback) ─────────────────────────────

    public function webhookQris(Request $request): JsonResponse
    {
        $reference = $request->order_id ?? $request->reference;
        $transactionStatus = $request->transaction_status ?? $request->status;

        $payment = Payment::where('gateway_reference', $reference)->first();
        if (!$payment) return response()->json(['message' => 'not found'], 404);

        if (in_array($transactionStatus, ['settlement', 'capture', 'PAID'])) {
            $payment->update(['status' => 'completed', 'paid_at' => now()]);
            $payment->order->update(['status' => 'confirmed']);
        } elseif (in_array($transactionStatus, ['cancel', 'expire', 'EXPIRED'])) {
            $payment->update(['status' => 'expired']);
            $payment->order->update(['status' => 'cancelled', 'cancellation_reason' => 'Pembayaran gagal/kedaluwarsa']);
        }

        return response()->json(['message' => 'ok']);
    }

    // ─── PROSES TRANSFER BANK ─────────────────────────────────────────────────

    public function processBankTransfer(Request $request, string $orderId): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'bank_transfer_reference' => 'required|string|max:100',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $order = Order::where('merchant_id', $request->user()->merchant_id)
            ->whereIn('status', ['created', 'confirmed'])
            ->findOrFail($orderId);

        $payment = Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'method'                  => 'bank_transfer',
                'status'                  => 'pending',
                'amount'                  => $order->grand_total,
                'bank_transfer_reference' => $request->bank_transfer_reference,
            ]
        );

        return response()->json([
            'message' => 'Referensi transfer dicatat. Konfirmasi penerimaan untuk menyelesaikan.',
            'payment' => $payment,
        ]);
    }

    public function confirmBankTransfer(Request $request, string $orderId): JsonResponse
    {
        $payment = Payment::whereHas('order', fn($q) =>
            $q->where('merchant_id', $request->user()->merchant_id)
        )->where('method', 'bank_transfer')->where('order_id', $orderId)->firstOrFail();

        $payment->update(['status' => 'completed', 'paid_at' => now()]);
        $payment->order->update(['status' => 'completed']);

        return response()->json(['message' => 'Transfer bank dikonfirmasi.', 'payment' => $payment]);
    }
}
