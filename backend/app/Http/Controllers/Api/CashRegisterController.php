<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\CashRegister;
use App\Models\CashRegisterLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class CashRegisterController extends Controller
{
    public function currentShift(Request $request): JsonResponse
    {
        $user = $request->user();
        $register = CashRegister::where('user_id', $user->id)
            ->where('status', 'open')
            ->first();

        return response()->json(['register' => $register]);
    }

    public function openShift(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'opening_amount' => 'required|numeric|min:0',
            'notes'          => 'nullable|string'
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $user = $request->user();

        // Cek apakah ada shift yang belum ditutup
        $activeRegister = CashRegister::where('user_id', $user->id)
            ->where('status', 'open')
            ->first();

        if ($activeRegister) {
            return response()->json(['message' => 'Masih ada shift yang belum ditutup.'], 400);
        }

        $register = CashRegister::create([
            'merchant_id'    => $user->merchant_id,
            'outlet_id'      => $user->outlet_id,
            'user_id'        => $user->id,
            'opening_amount' => $request->opening_amount,
            'notes'          => $request->notes,
            'status'         => 'open',
            'opened_at'      => now(),
        ]);

        return response()->json(['message' => 'Shift berhasil dibuka', 'register' => $register], 201);
    }

    public function closeShift(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'closing_amount' => 'required|numeric|min:0',
            'notes'          => 'nullable|string'
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $user = $request->user();
        $register = CashRegister::where('user_id', $user->id)
            ->where('status', 'open')
            ->first();

        if (!$register) {
            return response()->json(['message' => 'Tidak ada shift aktif untuk ditutup.'], 404);
        }

        // Hitung total ekspektasi (modal + uang masuk - uang keluar) tunai
        $sales = $register->logs()->where('transaction_type', 'sale')->where('payment_method', 'cash')->sum('amount');
        $refunds = $register->logs()->where('transaction_type', 'refund')->where('payment_method', 'cash')->sum('amount');
        $cashIn = $register->logs()->where('transaction_type', 'cash_in')->sum('amount');
        $cashOut = $register->logs()->where('transaction_type', 'cash_out')->sum('amount');

        $expectedAmount = $register->opening_amount + $sales + $cashIn - $refunds - $cashOut;

        $register->update([
            'closing_amount'  => $request->closing_amount,
            'expected_amount' => $expectedAmount,
            'status'          => 'closed',
            'closed_at'       => now(),
            'notes'           => $request->notes, // opsional: catatan selisih dsb
        ]);

        return response()->json(['message' => 'Shift berhasil ditutup', 'register' => $register]);
    }

    public function addLog(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'transaction_type' => 'required|in:cash_in,cash_out',
            'amount'           => 'required|numeric|min:0.01',
            'notes'            => 'required|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $user = $request->user();
        $register = CashRegister::where('user_id', $user->id)
            ->where('status', 'open')
            ->first();

        if (!$register) {
            return response()->json(['message' => 'Buka shift terlebih dahulu.'], 403);
        }

        $log = $register->logs()->create([
            'user_id'          => $user->id,
            'transaction_type' => $request->transaction_type,
            'amount'           => $request->amount,
            'payment_method'   => 'cash',
            'notes'            => $request->notes,
        ]);

        return response()->json(['message' => 'Catatan laci diperbarui.', 'log' => $log]);
    }
}
