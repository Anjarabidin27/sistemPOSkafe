<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ExpenseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $expenses = Expense::where('merchant_id', $request->user()->merchant_id)
            ->latest()
            ->paginate(50);
            
        return response()->json($expenses);
    }

    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'title'        => 'required|string|max:100',
            'category'     => 'required|in:labor,utility,rent,supplies,other',
            'amount'       => 'required|numeric|min:0.01',
            'expense_date' => 'required|date',
            'notes'        => 'nullable|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $expense = Expense::create([
            ...$v->validated(),
            'merchant_id' => $request->user()->merchant_id,
        ]);

        return response()->json(['expense' => $expense, 'message' => 'Pengeluaran dicatat.'], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $expense = Expense::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $v = Validator::make($request->all(), [
            'title'        => 'sometimes|string|max:100',
            'category'     => 'sometimes|in:labor,utility,rent,supplies,other',
            'amount'       => 'sometimes|numeric|min:0.01',
            'expense_date' => 'sometimes|date',
            'notes'        => 'nullable|string',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $expense->update($v->validated());
        return response()->json(['expense' => $expense, 'message' => 'Pengeluaran diperbarui.']);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $expense = Expense::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $expense->delete();
        return response()->json(['message' => 'Catatan pengeluaran dihapus.']);
    }
}
