<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Merchant;
use App\Models\MerchantSubscription;
use App\Models\Order;
use App\Models\PlatformPricing;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class SuperAdminController extends Controller
{
    // ─── DAFTAR MERCHANT ─────────────────────────────────────────────────────

    public function merchants(Request $request): JsonResponse
    {
        $query = Merchant::with(['subscription.plan'])
            ->withCount('orders');

        if ($request->status) $query->where('status', $request->status);
        if ($request->search) $query->where(fn($q) =>
            $q->where('name', 'like', "%{$request->search}%")
              ->orWhere('email', 'like', "%{$request->search}%"));

        $merchants = $query->latest()->paginate(20);
        return response()->json($merchants);
    }

    public function showMerchant(string $id): JsonResponse
    {
        $merchant = Merchant::with(['subscription.plan', 'outlets'])->findOrFail($id);
        $totalRevenue = Order::where('merchant_id', $id)
            ->where('status', 'completed')->sum('grand_total');
        $totalOrders  = Order::where('merchant_id', $id)->count();

        return response()->json([
            'merchant'      => $merchant,
            'total_revenue' => $totalRevenue,
            'total_orders'  => $totalOrders,
        ]);
    }

    // ─── MANAJEMEN SUBSCRIPTION MERCHANT ─────────────────────────────────────

    public function updateSubscription(Request $request, string $merchantId): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'plan_id'    => 'sometimes|uuid|exists:subscription_plans,id',
            'status'     => 'sometimes|in:trial,active,expired,cancelled',
            'expires_at' => 'sometimes|date',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $merchant = Merchant::findOrFail($merchantId);
        $sub = MerchantSubscription::where('merchant_id', $merchantId)->latest()->first();

        if ($sub) {
            $sub->update($v->validated());
        } else {
            $sub = MerchantSubscription::create([
                'merchant_id' => $merchantId,
                ...$v->validated(),
            ]);
        }

        // Sync merchant status
        if ($request->status === 'active') $merchant->update(['status' => 'active']);
        elseif ($request->status === 'expired') $merchant->update(['status' => 'inactive']);

        return response()->json(['subscription' => $sub]);
    }

    public function toggleMerchant(string $id): JsonResponse
    {
        $merchant = Merchant::findOrFail($id);
        $newStatus = $merchant->status === 'active' ? 'inactive' : 'active';
        $merchant->update(['status' => $newStatus]);
        return response()->json(['merchant' => $merchant, 'message' => "Merchant status diubah ke {$newStatus}."]);
    }

    // ─── PLATFORM METRICS ─────────────────────────────────────────────────────

    public function platformMetrics(): JsonResponse
    {
        $activeMerchants = Merchant::where('status', 'active')->count();
        $trialMerchants  = Merchant::where('status', 'trial')->count();

        $thisMonth = now()->startOfMonth();
        $mtdOrders   = Order::where('created_at', '>=', $thisMonth)->where('status', 'completed')->count();
        $mtdRevenue  = Order::where('created_at', '>=', $thisMonth)->where('status', 'completed')->sum('grand_total');

        // MRR = jumlah subscription aktif × harga paket
        $mrr = MerchantSubscription::where('status', 'active')
            ->join('subscription_plans', 'subscription_plans.id', '=', 'merchant_subscriptions.plan_id')
            ->sum('subscription_plans.price');

        // Merchant tumbuh per bulan (6 bulan terakhir)
        $merchantGrowth = Merchant::select(
                DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
                DB::raw('COUNT(*) as count'))
            ->where('created_at', '>=', now()->subMonths(5)->startOfMonth())
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return response()->json([
            'active_merchants' => $activeMerchants,
            'trial_merchants'  => $trialMerchants,
            'mtd_orders'       => $mtdOrders,
            'mtd_revenue'      => $mtdRevenue,
            'mrr'              => $mrr,
            'merchant_growth'  => $merchantGrowth,
        ]);
    }

    // ─── MANAJEMEN PAKET SUBSCRIPTION ────────────────────────────────────────

    public function plans(): JsonResponse
    {
        return response()->json(['plans' => SubscriptionPlan::all()]);
    }

    public function storePlan(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name'          => 'required|string',
            'billing_cycle' => 'required|in:monthly,quarterly,annual',
            'price'         => 'required|numeric|min:0',
            'features'      => 'nullable|array',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);
        $plan = SubscriptionPlan::create($v->validated());
        return response()->json(['plan' => $plan], 201);
    }

    public function updatePlan(Request $request, string $id): JsonResponse
    {
        $plan = SubscriptionPlan::findOrFail($id);
        $v = Validator::make($request->all(), [
            'name'          => 'sometimes|string',
            'billing_cycle' => 'sometimes|in:monthly,quarterly,annual',
            'price'         => 'sometimes|numeric|min:0',
            'features'      => 'nullable|array',
            'is_active'     => 'nullable|boolean',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);
        $plan->update($v->validated());
        return response()->json(['plan' => $plan]);
    }

    // ─── PLATFORM PRICING MANAGEMENT ─────────────────────────────────────────

    public function publicConfigs(): JsonResponse
    {
        $configs = \App\Models\PlatformPricing::where('key', 'like', 'landing_%')
            ->orWhere('key', 'like', 'subscription_%')
            ->orWhere('key', 'like', 'outlet_addon_monthly')
            ->get();
        return response()->json(['configs' => $configs]);
    }

    public function getPricing(): JsonResponse
    {
        $pricing = \App\Models\PlatformPricing::all();
        return response()->json(['pricing' => $pricing]);
    }

    public function updatePricing(Request $request, string $key): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'value'      => 'nullable|numeric|min:0',
            'text_value' => 'nullable|string',
            'notes'      => 'nullable|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $pricing = \App\Models\PlatformPricing::updateOrCreate(
            ['key' => $key],
            [
                'value'      => $request->value,
                'text_value' => $request->text_value,
                'notes'      => $request->notes,
                'updated_by' => $request->user()->id,
            ]
        );
        return response()->json(['pricing' => $pricing]);
    }
}
