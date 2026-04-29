<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /**
     * Get merchant profile
     */
    public function getMerchant(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant;
        return response()->json(['merchant' => $merchant]);
    }

    /**
     * Update merchant profile
     */
    public function updateMerchant(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant;
        
        $v = Validator::make($request->all(), [
            'name'        => 'required|string|max:255',
            'brand_color' => 'nullable|string|max:20',
            'address'     => 'nullable|string',
            'phone'       => 'nullable|string',
        ]);

        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $merchant->update($v->validated());

        return response()->json(['merchant' => $merchant, 'message' => 'Profil toko diperbarui.']);
    }

    /**
     * Update user (owner) profile
     */
    public function updateUser(Request $request): JsonResponse
    {
        $user = $request->user();

        $v = Validator::make($request->all(), [
            'name'  => 'required|string|max:255',
            'email' => [
                'required', 'email',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
        ]);

        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $user->update($v->validated());

        return response()->json(['user' => $user->load('merchant'), 'message' => 'Profil diperbarui.']);
    }

    /**
     * Change password
     */
    public function changePassword(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'current_password' => 'required',
            'password'         => 'required|string|min:8|confirmed',
        ]);

        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password_hash)) {
            return response()->json(['message' => 'Password saat ini tidak sesuai.'], 422);
        }

        $user->update([
            'password_hash' => Hash::make($request->password)
        ]);

        return response()->json(['message' => 'Password berhasil diubah.']);
    }
}
