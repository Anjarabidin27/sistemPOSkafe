<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MenuItem extends Model
{
    use HasUuids;

    protected $fillable = [
        'merchant_id', 'category_id', 'name', 'description',
        'price', 'photo_url', 'labels', 'is_available', 'sort_order',
        'stock_quantity', 'track_stock', 'low_stock_threshold',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'labels' => 'array',
        'is_available' => 'boolean',
        'track_stock' => 'boolean',
        'stock_quantity' => 'decimal:2',
        'low_stock_threshold' => 'decimal:2',
    ];

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
