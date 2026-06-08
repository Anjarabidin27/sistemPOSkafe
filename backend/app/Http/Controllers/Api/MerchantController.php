<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MerchantController extends Controller
{
    public function showSettings(Request $request): JsonResponse
    {
        return response()->json(['merchant' => $request->user()->merchant]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant;

        $v = Validator::make($request->all(), [
            'name'                => 'required|string|max:255',
            'phone'               => 'nullable|string|max:20',
            'address'             => 'nullable|string',
            'brand_color'         => 'nullable|string',
            'bank_name'           => 'nullable|string|max:100',
            'bank_account_no'     => 'nullable|string|max:50',
            'bank_account_name'   => 'nullable|string|max:100',
            'banner_url'          => 'nullable|string|max:1000',
            'banner_image'        => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'qris_image_url'      => 'nullable|string|max:1000',
            'qris_image'          => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'is_qris_enabled'     => 'string', // Handle string 'true'/'false' from FormData
            'is_cash_enabled'     => 'string',
            'is_transfer_enabled' => 'string',
            'theme'               => 'nullable|string',
        ]);

        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $data = $request->only([
            'name', 'phone', 'address', 'brand_color', 'banner_url',
            'bank_name', 'bank_account_no', 'bank_account_name',
            'tax_rate', 'service_charge_rate', 'theme', 'qris_image_url',
        ]);

        if ($request->has('app_customization')) {
            $val = $request->input('app_customization');
            $data['app_customization'] = is_string($val) ? json_decode($val, true) : $val;
        }

        // Boolean mapping because FormData sends everything as strings
        $data['is_qris_enabled'] = $request->is_qris_enabled === 'true';
        $data['is_cash_enabled'] = $request->is_cash_enabled === 'true';
        $data['is_transfer_enabled'] = $request->is_transfer_enabled === 'true';
        $data['is_tax_enabled'] = $request->is_tax_enabled === 'true';
        $data['is_service_charge_enabled'] = $request->is_service_charge_enabled === 'true';

        // Handle Image Upload
        if ($request->hasFile('banner_image')) {
            $path = $request->file('banner_image')->store('merchants/banners', 'public');
            $data['banner_url'] = url('/storage/' . $path);
        }

        if ($request->hasFile('qris_image')) {
            $path = $request->file('qris_image')->store('merchants/qris', 'public');
            $data['qris_image_url'] = url('/storage/' . $path);
        }

        $merchant->update($data);

        return response()->json([
            'message'  => 'Pengaturan toko berhasil diperbarui.',
            'merchant' => $merchant
        ]);
    }
}
