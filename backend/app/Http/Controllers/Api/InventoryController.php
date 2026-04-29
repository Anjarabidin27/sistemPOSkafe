<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryLog;
use App\Models\MenuItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class InventoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = MenuItem::where('merchant_id', $request->user()->merchant_id)
            ->where('track_stock', true)
            ->orderBy('stock_quantity', 'asc')
            ->get();
        
        return response()->json(['items' => $items]);
    }

    public function adjustStock(Request $request, string $id): JsonResponse
    {
        $item = MenuItem::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        
        $v = Validator::make($request->all(), [
            'type'     => 'required|in:in,out,adjustment',
            'quantity' => 'required|numeric|min:0.01',
            'note'     => 'nullable|string|max:255',
        ]);

        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        DB::beginTransaction();
        try {
            $qty = $request->quantity;
            $oldStock = $item->stock_quantity;
            $newStock = ($request->type === 'in') ? $oldStock + $qty : $oldStock - $qty;

            if ($request->type === 'adjustment') {
                $newStock = $qty; // Qty is the absolute outcome
                $qty = abs($newStock - $oldStock);
            }

            $item->update(['stock_quantity' => $newStock]);

            InventoryLog::create([
                'merchant_id'  => $item->merchant_id,
                'menu_item_id' => $item->id,
                'user_id'      => $request->user()->id,
                'type'         => $request->type,
                'quantity'     => $qty,
                'stock_after'  => $newStock,
                'note'         => $request->note,
            ]);

            DB::commit();
            return response()->json(['item' => $item, 'message' => 'Stok berhasil diperbarui.']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal update stok.', 'error' => $e->getMessage()], 500);
        }
    }

    public function history(Request $request, string $id): JsonResponse
    {
        $logs = InventoryLog::with('user:id,name')
            ->where('merchant_id', $request->user()->merchant_id)
            ->where('menu_item_id', $id)
            ->latest()
            ->paginate(20);
            
        return response()->json($logs);
    }
}
