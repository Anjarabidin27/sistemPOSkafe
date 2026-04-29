<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Outlet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class OutletController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $outlets = Outlet::where('merchant_id', $request->user()->merchant_id)
            ->orderBy('is_primary', 'desc')
            ->orderBy('name', 'asc')
            ->get();
        return response()->json(['outlets' => $outlets]);
    }

    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name'    => 'required|string|max:255',
            'address' => 'nullable|string',
            'phone'   => 'nullable|string|max:20',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $outlet = Outlet::create([
            'merchant_id' => $request->user()->merchant_id,
            'name'        => $request->name,
            'address'     => $request->address,
            'phone'       => $request->phone,
            'status'      => 'active',
        ]);

        return response()->json(['outlet' => $outlet], 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $outlet = Outlet::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        return response()->json(['outlet' => $outlet]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $outlet = Outlet::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $v = Validator::make($request->all(), [
            'name'    => 'sometimes|string|max:255',
            'address' => 'nullable|string',
            'phone'   => 'nullable|string|max:20',
            'status'  => 'sometimes|in:active,inactive',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $outlet->update($v->validated());
        return response()->json(['outlet' => $outlet]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $outlet = Outlet::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        if ($outlet->is_primary) {
            return response()->json(['message' => 'Outlet utama tidak bisa dihapus.'], 400);
        }
        $outlet->delete();
        return response()->json(['message' => 'Outlet berhasil dihapus.']);
    }

    public function setPrimary(Request $request, string $id): JsonResponse
    {
        $merchantId = $request->user()->merchant_id;
        $outlet = Outlet::where('merchant_id', $merchantId)->findOrFail($id);

        Outlet::where('merchant_id', $merchantId)->update(['is_primary' => false]);
        $outlet->update(['is_primary' => true]);

        return response()->json(['message' => 'Outlet utama berhasil diubah.', 'outlet' => $outlet]);
    }
}
