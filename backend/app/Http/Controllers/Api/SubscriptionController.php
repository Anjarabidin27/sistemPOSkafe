<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant->load(['subscription.plan']);
        return response()->json([
            'subscription' => $merchant->subscription,
            'plan'         => $merchant->subscription?->plan,
            'status'       => $merchant->subscription?->status ?? 'none',
            'expires_at'   => $merchant->subscription?->expires_at,
        ]);
    }
}
