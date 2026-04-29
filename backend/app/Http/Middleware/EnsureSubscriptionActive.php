<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSubscriptionActive
{
    /**
     * Blok operasi jika merchant subscription sudah expired.
     * Grace period 7 hari setelah kedaluwarsa sebelum full lockout.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || $user->role === 'super_admin') {
            return $next($request);
        }

        $merchant = $user->merchant;
        if (!$merchant) return $next($request);

        $subscription = $merchant->subscription;

        if (!$subscription) {
            return response()->json([
                'message' => 'Tidak ada subscription aktif. Silakan berlangganan untuk menggunakan fitur ini.',
                'code'    => 'NO_SUBSCRIPTION',
            ], 403);
        }

        if ($subscription->status === 'cancelled') {
            return response()->json([
                'message' => 'Subscription dibatalkan. Silakan perbarui subscription Anda.',
                'code'    => 'SUBSCRIPTION_CANCELLED',
            ], 403);
        }

        // Grace period 7 hari setelah expired
        if ($subscription->status === 'expired' ||
            ($subscription->expires_at && $subscription->expires_at->addDays(7)->isPast())) {
            return response()->json([
                'message' => 'Subscription kedaluwarsa. Dashboard dalam mode read-only. Silakan perbarui subscription.',
                'code'    => 'SUBSCRIPTION_EXPIRED',
            ], 403);
        }

        return $next($request);
    }
}
