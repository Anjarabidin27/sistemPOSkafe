<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Table;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class TableController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tables = Table::where('merchant_id', $request->user()->merchant_id)
            ->withCount(['orders as active_orders_count' => fn($q) =>
                $q->whereNotIn('status', ['completed', 'cancelled'])])
            ->orderBy('table_number')
            ->get();
        return response()->json(['tables' => $tables]);
    }

    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'table_number' => 'required|string|max:20',
            'capacity'     => 'nullable|integer|min:1',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $table = Table::create([
            'merchant_id'   => $request->user()->merchant_id,
            'table_number'  => $request->table_number,
            'capacity'      => $request->capacity,
            'qr_token'      => Str::random(32),
            'is_active'     => true,
        ]);

        $merchant = $request->user()->merchant;
        $customerAppUrl = rtrim(env('CUSTOMER_APP_URL', 'http://localhost:5174'), '/');
        $qrUrl = "{$customerAppUrl}/{$merchant->slug}/{$table->qr_token}";
        $table->update(['qr_code_url' => $qrUrl]);

        return response()->json(['table' => $table], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $table = Table::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $v = Validator::make($request->all(), [
            'table_number' => 'sometimes|string|max:20',
            'capacity'     => 'nullable|integer|min:1',
            'is_active'    => 'nullable|boolean',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);
        $table->update($v->validated());
        return response()->json(['table' => $table]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $table = Table::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $table->delete();
        return response()->json(['message' => 'Meja dihapus.']);
    }

    public function regenerateQr(Request $request, string $id): JsonResponse
    {
        $table = Table::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $table->regenerateQrToken();
        $merchant = $request->user()->merchant;
        $customerAppUrl = rtrim(env('CUSTOMER_APP_URL', 'http://localhost:5174'), '/');
        $qrUrl = "{$customerAppUrl}/{$merchant->slug}/{$table->qr_token}";
        $table->update(['qr_code_url' => $qrUrl]);
        return response()->json(['table' => $table, 'message' => 'QR code berhasil diperbarui.']);
    }

    // ─── Public: Resolve QR Token → Merchant + Table Info ───────────────────

    public function resolveQr(string $merchantSlug, string $qrToken): JsonResponse
    {
        $table = Table::whereHas('merchant', fn($q) => $q->where('slug', $merchantSlug))
            ->where('qr_token', $qrToken)
            ->where('is_active', true)
            ->with('merchant:id,name,logo_url,brand_color,banner_url,theme,promo_banners,slug,tax_rate,service_charge_rate,is_tax_enabled,is_service_charge_enabled')
            ->firstOrFail();

        return response()->json([
            'table' => [
                'id'           => $table->id,
                'table_number' => $table->table_number,
            ],
            'merchant' => $table->merchant,
        ]);
    }
}
