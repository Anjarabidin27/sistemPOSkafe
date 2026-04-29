<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Promotion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PromotionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $promos = Promotion::where('merchant_id', $request->user()->merchant_id)
            ->with('outlet:id,name')
            ->latest()->get();
        return response()->json(['promotions' => $promos]);
    }

    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name'                  => 'required|string|max:255',
            'code'                  => 'nullable|string|max:50',
            'outlet_id'             => 'nullable|uuid|exists:outlets,id',
            'description'           => 'nullable|string',
            'type'                  => 'required|in:percentage,fixed_amount,bundle',
            'discount_value'        => 'required|numeric|min:0',
            'minimum_order_amount'  => 'nullable|numeric|min:0',
            'max_total_uses'        => 'nullable|integer|min:1',
            'max_per_customer'      => 'nullable|integer|min:1',
            'applicable_item_ids'   => 'nullable|array',
            'apply_to_all_items'    => 'nullable|boolean',
            'target'                => 'nullable|in:all,segment',
            'starts_at'             => 'nullable|date',
            'ends_at'               => 'nullable|date|after_or_equal:starts_at',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $promo = Promotion::create([
            ...$v->validated(),
            'merchant_id' => $request->user()->merchant_id,
            'status'      => 'active',
        ]);
        return response()->json(['promotion' => $promo], 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $promo = Promotion::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        return response()->json(['promotion' => $promo]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $promo = Promotion::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $v = Validator::make($request->all(), [
            'name'                  => 'sometimes|string|max:255',
            'code'                  => 'nullable|string|max:50',
            'outlet_id'             => 'nullable|uuid|exists:outlets,id',
            'description'           => 'nullable|string',
            'type'                  => 'sometimes|in:percentage,fixed_amount,bundle',
            'discount_value'        => 'sometimes|numeric|min:0',
            'minimum_order_amount'  => 'nullable|numeric|min:0',
            'max_total_uses'        => 'nullable|integer|min:1',
            'max_per_customer'      => 'nullable|integer|min:1',
            'applicable_item_ids'   => 'nullable|array',
            'apply_to_all_items'    => 'nullable|boolean',
            'target'                => 'nullable|in:all,segment',
            'starts_at'             => 'nullable|date',
            'ends_at'               => 'nullable|date',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);
        $promo->update($v->validated());
        return response()->json(['promotion' => $promo]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        Promotion::where('merchant_id', $request->user()->merchant_id)->findOrFail($id)->delete();
        return response()->json(['message' => 'Promosi dihapus.']);
    }

    public function activate(Request $request, string $id): JsonResponse
    {
        $promo = Promotion::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $promo->update(['status' => 'active']);
        return response()->json(['promotion' => $promo]);
    }

    public function deactivate(Request $request, string $id): JsonResponse
    {
        $promo = Promotion::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $promo->update(['status' => 'inactive']);
        return response()->json(['promotion' => $promo]);
    }

    public function publicValidate(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'merchant_slug' => 'required|string|exists:merchants,slug',
            'code'        => 'required|string',
            'subtotal'    => 'required|numeric|min:0',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $merchant = \App\Models\Merchant::where('slug', $request->merchant_slug)->firstOrFail();

        $promo = Promotion::where('merchant_id', $merchant->id)
            ->where('code', $request->code)
            ->first();

        if (!$promo || !$promo->isCurrentlyActive()) {
            return response()->json(['message' => 'Voucher tidak valid atau sudah kedaluwarsa.'], 400);
        }

        if ($request->subtotal < $promo->minimum_order_amount) {
            return response()->json(['message' => "Minimal order Rp " . number_format($promo->minimum_order_amount, 0, ',', '.') . " untuk menggunakan voucher ini."], 400);
        }

        $discount = $promo->calculateDiscount((float) $request->subtotal);

        return response()->json([
            'message' => 'Voucher berhasil digunakan',
            'promotion' => [
                'id' => $promo->id,
                'code' => $promo->code,
                'type' => $promo->type,
                'discount_value' => $promo->discount_value,
            ],
            'discount_amount' => $discount,
        ]);
    }
}
