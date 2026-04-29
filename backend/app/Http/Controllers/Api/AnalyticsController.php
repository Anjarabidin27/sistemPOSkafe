<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    // ─── DASHBOARD OWNER (Revenue cards + chart) ─────────────────────────────

    public function dashboard(Request $request): JsonResponse
    {
        $merchantId = $request->user()->merchant_id;
        $todayDate  = now()->toDateString();
        $yesterdayDate = now()->subDay()->toDateString();
        $thisMonth  = now()->startOfMonth();

        // Stats Hari Ini (Revenue)
        $todayRevenue = Order::where('merchant_id', $merchantId)->whereDate('created_at', $todayDate)->where('status', 'completed')->sum('grand_total');
        $todayOrders = Order::where('merchant_id', $merchantId)->whereDate('created_at', $todayDate)->where('status', 'completed')->count();
        $todayAov = $todayOrders > 0 ? $todayRevenue / $todayOrders : 0;
        $newCustomersToday = Customer::where('merchant_id', $merchantId)->whereDate('created_at', $todayDate)->count();

        // ── BARU: Expenses & Profit ──
        $todayExpense = \App\Models\Expense::where('merchant_id', $merchantId)->whereDate('expense_date', $todayDate)->sum('amount');
        $monthExpense = \App\Models\Expense::where('merchant_id', $merchantId)->where('expense_date', '>=', $thisMonth)->sum('amount');
        $monthRevenue = Order::where('merchant_id', $merchantId)->where('created_at', '>=', $thisMonth)->where('status', 'completed')->sum('grand_total');

        // ── BARU: Inventory Alerts ──
        $lowStockCount = \App\Models\MenuItem::where('merchant_id', $merchantId)
            ->where('track_stock', true)
            ->whereRaw('stock_quantity <= low_stock_threshold')
            ->count();

        // Stats Kemarin (untuk tren)
        $yesterdayRevenue = Order::where('merchant_id', $merchantId)->whereDate('created_at', $yesterdayDate)->where('status', 'completed')->sum('grand_total');
        $yesterdayOrders = Order::where('merchant_id', $merchantId)->whereDate('created_at', $yesterdayDate)->where('status', 'completed')->count();
        $yesterdayAov = $yesterdayOrders > 0 ? $yesterdayRevenue / $yesterdayOrders : 0;
        $newCustomersYesterday = Customer::where('merchant_id', $merchantId)->whereDate('created_at', $yesterdayDate)->count();

        // Revenue 7 hari terakhir
        $revenueChart = Order::where('merchant_id', $merchantId)
            ->where('status', 'completed')
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('SUM(grand_total) as revenue'), DB::raw('COUNT(*) as orders'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Hourly Trend (Pola jam sibuk hari ini)
        $hourlyTrend = Order::where('merchant_id', $merchantId)
            ->whereDate('created_at', $todayDate)
            ->where('status', 'completed')
            ->select(DB::raw('HOUR(created_at) as hour'), DB::raw('COUNT(*) as count'))
            ->groupBy('hour')
            ->orderBy('hour')
            ->get()
            ->map(fn($item) => ['hour' => str_pad($item->hour, 2, '0', STR_PAD_LEFT), 'count' => $item->count]);

        // Top 5 item hari ini
        $topItems = OrderItem::whereHas('order', fn($q) =>
                $q->where('merchant_id', $merchantId)
                  ->whereDate('created_at', $todayDate)
                  ->where('status', 'completed'))
            ->select('item_name_snapshot as name', DB::raw('SUM(quantity) as total_sold'), DB::raw('SUM(subtotal) as total_revenue'))
            ->groupBy('item_name_snapshot')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        // Breakdown metode pembayaran bulan ini
        $paymentBreakdown = Payment::whereHas('order', fn($q) =>
                $q->where('merchant_id', $merchantId)
                  ->where('created_at', '>=', $thisMonth))
            ->where('status', 'completed')
            ->select('method', DB::raw('COUNT(*) as count'), DB::raw('SUM(amount) as total'))
            ->groupBy('method')
            ->get();

        // 5 Pesanan terakhir
        $recentOrders = Order::where('merchant_id', $merchantId)
            ->with(['items', 'customer', 'table', 'payment'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'today' => [
                'revenue'       => (float)$todayRevenue,
                'expense'       => (float)$todayExpense,
                'profit'        => (float)($todayRevenue - $todayExpense),
                'orders'        => $todayOrders,
                'aov'           => (float)round($todayAov, 2),
                'new_customers' => $newCustomersToday,
            ],
            'month' => [
                'revenue' => (float)$monthRevenue,
                'expense' => (float)$monthExpense,
                'profit'  => (float)($monthRevenue - $monthExpense),
            ],
            'yesterday' => [
                'revenue'       => (float)$yesterdayRevenue,
                'orders'        => $yesterdayOrders,
                'aov'           => (float)round($yesterdayAov, 2),
                'new_customers' => $newCustomersYesterday,
            ],
            'inventory' => [
                'low_stock_count' => $lowStockCount,
            ],
            'revenue_chart'      => $revenueChart,
            'hourly_trend'       => $hourlyTrend,
            'top_items'          => $topItems,
            'payment_breakdown'  => $paymentBreakdown,
            'recent_orders'      => $recentOrders,
        ]);
    }

    // ─── LAPORAN ITEM TERLARIS ────────────────────────────────────────────────

    public function topItems(Request $request): JsonResponse
    {
        $merchantId = $request->user()->merchant_id;
        $from = $request->from ?? now()->startOfMonth()->toDateString();
        $to   = $request->to   ?? now()->toDateString();

        $items = OrderItem::whereHas('order', fn($q) =>
                $q->where('merchant_id', $merchantId)
                  ->whereBetween('created_at', [$from . ' 00:00:00', $to . ' 23:59:59'])
                  ->where('status', 'completed'))
            ->select(
                'item_name_snapshot as name',
                DB::raw('SUM(quantity) as total_sold'),
                DB::raw('SUM(subtotal) as total_revenue')
            )
            ->groupBy('item_name_snapshot')
            ->orderByDesc('total_sold')
            ->limit($request->get('limit', 20))
            ->get();

        return response()->json(['items' => $items, 'from' => $from, 'to' => $to]);
    }

    // ─── INSIGHT PELANGGAN ────────────────────────────────────────────────────

    public function customerInsights(Request $request): JsonResponse
    {
        $merchantId = $request->user()->merchant_id;
        $thisMonth  = now()->startOfMonth();

        $totalCustomers = Customer::where('merchant_id', $merchantId)->count();
        $newThisMonth   = Customer::where('merchant_id', $merchantId)
            ->where('created_at', '>=', $thisMonth)->count();
        $returningThisMonth = Customer::where('merchant_id', $merchantId)
            ->where('total_orders', '>', 1)
            ->where('last_visit_at', '>=', $thisMonth)->count();

        $topCustomers = Customer::where('merchant_id', $merchantId)
            ->orderByDesc('total_orders')
            ->limit(10)
            ->get(['id', 'name', 'phone_number', 'total_orders', 'total_spend', 'last_visit_at']);

        return response()->json([
            'summary' => [
                'total_customers'        => $totalCustomers,
                'new_this_month'         => $newThisMonth,
                'returning_this_month'   => $returningThisMonth,
            ],
            'top_customers' => $topCustomers,
        ]);
    }

    public function exportTransactions(Request $request)
    {
        $merchantId = $request->user()->merchant_id;
        $from = $request->get('from', now()->startOfMonth());
        $to   = $request->get('to', now()->endOfMonth());

        $orders = \App\Models\Order::where('merchant_id', $merchantId)
            ->where('status', 'completed')
            ->whereBetween('created_at', [$from, $to])
            ->with(['payment', 'customer', 'kasir'])
            ->orderBy('created_at', 'asc')
            ->get();

        $callback = function() use ($orders) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Tanggal', 'Order Number', 'Tipe', 'Customer', 'Kasir', 'Subtotal', 'Diskon', 'Pajak', 'Service Charge', 'Total', 'Metode Pembayaran']);

            foreach ($orders as $order) {
                fputcsv($file, [
                    $order->created_at->format('Y-m-d H:i'),
                    $order->order_number,
                    $order->order_type,
                    $order->customer?->name ?? 'Guest',
                    $order->kasir?->name ?? 'System/QR',
                    $order->subtotal,
                    $order->discount_amount,
                    $order->tax_amount,
                    $order->service_charge_amount,
                    $order->grand_total,
                    $order->payment?->method ?? '-',
                ]);
            }
            fclose($file);
        };

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=laporan-transaksi-" . now()->format('Ymd') . ".csv",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        return response()->stream($callback, 200, $headers);
    }
}
