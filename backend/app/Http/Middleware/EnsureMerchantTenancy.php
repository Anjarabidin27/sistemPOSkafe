<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureMerchantTenancy
{
    /**
     * Scope semua query ke merchant_id dari user yang sedang login.
     * Super Admin dibebaskan dari middleware ini.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Super admin tidak perlu tenant scoping
        if ($user->role === 'super_admin') {
            return $next($request);
        }

        if (!$user->merchant_id) {
            return response()->json(['message' => 'User tidak terhubung ke merchant manapun.'], 403);
        }

        return $next($request);
    }
}
