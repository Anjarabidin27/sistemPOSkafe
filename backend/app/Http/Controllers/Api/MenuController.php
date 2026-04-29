<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MenuController extends Controller
{
    // ─── CATEGORIES ─────────────────────────────────────────────────────────

    public function indexCategories(Request $request): JsonResponse
    {
        $categories = Category::where('merchant_id', $request->user()->merchant_id)
            ->orderBy('sort_order')
            ->withCount(['menuItems as available_items_count' => fn($q) => $q->where('is_available', true)])
            ->get();
        return response()->json(['categories' => $categories]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name'       => 'required|string|max:100',
            'icon'       => 'nullable|string',
            'color'      => 'nullable|string|max:20',
            'sort_order' => 'nullable|integer',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $category = Category::create([
            ...$v->validated(),
            'merchant_id' => $request->user()->merchant_id,
        ]);
        return response()->json(['category' => $category], 201);
    }

    public function updateCategory(Request $request, string $id): JsonResponse
    {
        $category = Category::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $v = Validator::make($request->all(), [
            'name'       => 'sometimes|string|max:100',
            'icon'       => 'nullable|string',
            'color'      => 'nullable|string|max:20',
            'sort_order' => 'nullable|integer',
            'is_active'  => 'nullable|boolean',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);
        $category->update($v->validated());
        return response()->json(['category' => $category]);
    }

    public function destroyCategory(Request $request, string $id): JsonResponse
    {
        $category = Category::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $category->delete();
        return response()->json(['message' => 'Kategori dihapus.']);
    }

    // ─── MENU ITEMS ──────────────────────────────────────────────────────────

    public function index(Request $request): JsonResponse
    {
        $items = MenuItem::where('merchant_id', $request->user()->merchant_id)
            ->with('category')
            ->when($request->category_id, fn($q) => $q->where('category_id', $request->category_id))
            ->when($request->search, fn($q) => $q->where('name', 'like', '%'.$request->search.'%'))
            ->orderBy('sort_order')
            ->get();
        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'price'       => 'required|numeric|min:0',
            'category_id' => 'nullable|uuid|exists:categories,id',
            'photo_url'   => 'nullable|string',
            'labels'      => 'nullable|array',
            'is_available'=> 'nullable|boolean',
            'sort_order'  => 'nullable|integer',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $item = MenuItem::create([
            ...$v->validated(),
            'merchant_id' => $request->user()->merchant_id,
        ]);
        return response()->json(['item' => $item->load('category')], 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $item = MenuItem::where('merchant_id', $request->user()->merchant_id)
            ->with('category')->findOrFail($id);
        return response()->json(['item' => $item]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $item = MenuItem::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $v = Validator::make($request->all(), [
            'name'        => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'price'       => 'sometimes|numeric|min:0',
            'category_id' => 'nullable|uuid|exists:categories,id',
            'photo_url'   => 'nullable|string',
            'labels'      => 'nullable|array',
            'is_available'=> 'nullable|boolean',
            'sort_order'  => 'nullable|integer',
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);
        $item->update($v->validated());
        return response()->json(['item' => $item->load('category')]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $item = MenuItem::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $item->delete();
        return response()->json(['message' => 'Item menu dihapus.']);
    }

    public function toggleAvailability(Request $request, string $id): JsonResponse
    {
        $item = MenuItem::where('merchant_id', $request->user()->merchant_id)->findOrFail($id);
        $item->update(['is_available' => !$item->is_available]);
        return response()->json(['item' => $item, 'message' => 'Status ketersediaan diperbarui.']);
    }

    // ─── PUBLIC: menu untuk customer (via QR) ───────────────────────────────

    public function publicMenu(string $merchantSlug): JsonResponse
    {
        $merchant = \App\Models\Merchant::where('slug', $merchantSlug)->firstOrFail();
        
        $categories = Category::where('merchant_id', $merchant->id)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $items = MenuItem::where('merchant_id', $merchant->id)
            ->where('is_available', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'merchant' => [
                'id' => $merchant->id,
                'name' => $merchant->name,
                'logo_url' => $merchant->logo_url,
                'brand_color' => $merchant->brand_color,
                'tax_rate' => $merchant->tax_rate,
                'service_charge_rate' => $merchant->service_charge_rate,
                'is_tax_enabled' => $merchant->is_tax_enabled,
                'is_service_charge_enabled' => $merchant->is_service_charge_enabled,
            ],
            'categories' => $categories,
            'items' => $items,
        ]);
    }
}
