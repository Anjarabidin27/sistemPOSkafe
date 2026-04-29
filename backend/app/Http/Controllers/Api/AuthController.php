<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Merchant;
use App\Models\MerchantSubscription;
use App\Models\OtpSession;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    // ─── OWNER/KASIR/SUPERADMIN LOGIN ───────────────────────────────────────

    public function login(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $user = User::where('email', $request->email)->where('is_active', true)->first();
        if (!$user || !Hash::check($request->password, $user->password_hash)) {
            return response()->json(['message' => 'Email atau password salah.'], 401);
        }

        $user->update(['last_login_at' => now()]);
        $token = $user->createToken('auth-token', [$user->role])->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'merchant_id' => $user->merchant_id,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Berhasil logout.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load(['merchant', 'outlet']);
        return response()->json(['user' => $user]);
    }

    // ─── MERCHANT REGISTER ──────────────────────────────────────────────────

    public function registerMerchant(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'business_name' => 'required|string|max:255',
            'slug' => 'required|string|unique:merchants,slug|regex:/^[a-z0-9\-]+$/',
            'owner_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'phone' => 'nullable|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        // 1. Buat merchant
        $merchant = Merchant::create([
            'name' => $request->business_name,
            'slug' => $request->slug,
            'phone' => $request->phone,
            'email' => $request->email,
            'status' => 'trial',
        ]);

        // 2. Buat user owner
        $owner = User::create([
            'merchant_id' => $merchant->id,
            'name' => $request->owner_name,
            'email' => $request->email,
            'password_hash' => Hash::make($request->password),
            'role' => 'owner',
            'is_active' => true,
        ]);

        // 3. Outlet utama
        $outlet = $merchant->outlets()->create([
            'name' => $request->business_name,
            'is_primary' => true,
            'status' => 'active',
            'activated_at' => now(),
        ]);

        // Assign owner ke outlet utama (biar ga null)
        $owner->update(['outlet_id' => $outlet->id]);

        // 4. Trial subscription 14 hari
        $starterPlan = SubscriptionPlan::where('name', 'like', '%Starter%')->first();
        MerchantSubscription::create([
            'merchant_id' => $merchant->id,
            'plan_id' => $starterPlan?->id ?? SubscriptionPlan::first()?->id,
            'status' => 'trial',
            'starts_at' => now(),
            'expires_at' => now()->addDays(14),
        ]);

        $token = $owner->createToken('auth-token', ['owner'])->plainTextToken;

        return response()->json([
            'message' => 'Merchant berhasil didaftarkan. Trial 14 hari dimulai.',
            'token' => $token,
            'merchant' => $merchant,
            'user' => $owner,
        ], 201);
    }

    // ─── KASIR MANAGEMENT ───────────────────────────────────────────────────

    public function createKasir(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'outlet_id' => 'required|uuid|exists:outlets,id',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $merchant = $request->user()->merchant;
        $kasir = User::create([
            'merchant_id' => $merchant->id,
            'outlet_id'   => $request->outlet_id,
            'name' => $request->name,
            'email' => $request->email,
            'password_hash' => Hash::make($request->password),
            'role' => 'kasir',
            'is_active' => true,
        ]);

        return response()->json(['kasir' => $kasir->load('outlet')], 201);
    }

    public function listKasir(Request $request): JsonResponse
    {
        $kasirs = User::where('merchant_id', $request->user()->merchant_id)
            ->where('role', 'kasir')
            ->with('outlet:id,name')
            ->get(['id', 'name', 'email', 'outlet_id', 'is_active', 'last_login_at', 'created_at']);
        return response()->json(['kasirs' => $kasirs]);
    }

    public function toggleKasir(Request $request, string $id): JsonResponse
    {
        $kasir = User::where('merchant_id', $request->user()->merchant_id)
            ->where('role', 'kasir')->findOrFail($id);
        $kasir->update(['is_active' => !$kasir->is_active]);
        return response()->json(['kasir' => $kasir]);
    }

    public function deleteKasir(Request $request, string $id): JsonResponse
    {
        $kasir = User::where('merchant_id', $request->user()->merchant_id)
            ->where('role', 'kasir')->findOrFail($id);
        $kasir->delete();
        return response()->json(['message' => 'Kasir dihapus.']);
    }

    // ─── CUSTOMER OTP ────────────────────────────────────────────────────────

    public function sendOtp(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'phone_number' => 'required|string',
            'merchant_id' => 'required|uuid|exists:merchants,id',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        // Hapus OTP lama yang belum expired
        OtpSession::where('phone_number', $request->phone_number)
            ->where('merchant_id', $request->merchant_id)
            ->where('is_verified', false)
            ->delete();

        $otp = rand(100000, 999999); // 6 digit
        OtpSession::create([
            'phone_number' => $request->phone_number,
            'merchant_id' => $request->merchant_id,
            'otp_code' => (string) $otp,
            'attempt_count' => 0,
            'is_verified' => false,
            'expires_at' => now()->addMinutes(5),
        ]);

        // TODO: Kirim SMS via Zenziva/Twilio
        // Di development, log OTP saja
        logger("OTP untuk {$request->phone_number}: {$otp}");

        return response()->json(['message' => 'OTP dikirim.', 'dev_otp' => app()->isLocal() ? $otp : null]);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'phone_number' => 'required|string',
            'merchant_id' => 'required|uuid|exists:merchants,id',
            'otp_code' => 'required|string|size:6',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $session = OtpSession::where('phone_number', $request->phone_number)
            ->where('merchant_id', $request->merchant_id)
            ->where('is_verified', false)
            ->latest()
            ->first();

        if (!$session) return response()->json(['message' => 'OTP tidak ditemukan. Minta OTP baru.'], 404);
        if ($session->isExpired()) return response()->json(['message' => 'OTP sudah kedaluwarsa.'], 410);
        if ($session->isMaxAttempts()) return response()->json(['message' => 'Terlalu banyak percobaan. Minta OTP baru.'], 429);

        $session->increment('attempt_count');

        if ($session->otp_code !== $request->otp_code) {
            return response()->json(['message' => 'OTP salah.', 'attempts_left' => 3 - $session->attempt_count], 401);
        }

        $session->update(['is_verified' => true]);

        // Buat atau temukan customer
        $customer = Customer::firstOrCreate(
            ['phone_number' => $request->phone_number, 'merchant_id' => $request->merchant_id],
            ['last_visit_at' => now()]
        );
        $customer->update(['last_visit_at' => now()]);

        return response()->json([
            'message' => 'Verifikasi berhasil.',
            'customer' => $customer,
            'customer_token' => encrypt($customer->id . '|' . $request->merchant_id),
        ]);
    }
}
