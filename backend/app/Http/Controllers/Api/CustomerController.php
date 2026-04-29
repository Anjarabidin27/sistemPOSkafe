<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = \App\Models\Customer::where('merchant_id', $request->user()->merchant_id)
            ->latest();

        if ($request->search) {
            $s = $request->search;
            $query->where(function($q) use ($s) {
                $q->where('name', 'like', "%$s%")
                  ->orWhere('email', 'like', "%$s%")
                  ->orWhere('phone_number', 'like', "%$s%");
            });
        }

        return response()->json($query->paginate($request->integer('per_page', 20)));
    }

    public function myPoints(Request $request): JsonResponse
    {
        $token = $request->header('X-Customer-Token') ?? $request->customer_token;
        if (!$token) return response()->json(['message' => 'Token required.'], 401);

        try {
            [$customerId, $merchantId] = explode('|', decrypt($token));
            $customer = \App\Models\Customer::where('merchant_id', $merchantId)->findOrFail($customerId);
            return response()->json([
                'points_balance' => $customer->points_balance,
                'customer_name'  => $customer->name,
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Invalid token.'], 410);
        }
    }
    public function showPoints(Request $request, string $id): JsonResponse
    {
        $customer = \App\Models\Customer::where('merchant_id', $request->user()->merchant_id)
            ->findOrFail($id);
        return response()->json([
            'points_balance' => $customer->points_balance,
            'customer_name'  => $customer->name,
            'phone_number'   => $customer->phone_number,
        ]);
    }
}
