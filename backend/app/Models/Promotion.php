<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Promotion extends Model
{
    use HasUuids;

    protected $fillable = [
        'merchant_id', 'outlet_id', 'name', 'code', 'description', 'type',
        'discount_value', 'minimum_order_amount',
        'max_total_uses', 'max_per_customer',
        'applicable_item_ids', 'apply_to_all_items',
        'target', 'status', 'starts_at', 'ends_at',
    ];

    protected $casts = [
        'discount_value' => 'decimal:2',
        'minimum_order_amount' => 'decimal:2',
        'applicable_item_ids' => 'array',
        'apply_to_all_items' => 'boolean',
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
    ];

    protected $appends = ['is_active'];

    public function getIsActiveAttribute(): bool
    {
        return $this->isCurrentlyActive();
    }

    public function isCurrentlyActive(): bool
    {
        if ($this->status !== 'active') return false;
        $now = now();
        if ($this->starts_at && $now->lt($this->starts_at)) return false;
        if ($this->ends_at && $now->gt($this->ends_at)) return false;
        return true;
    }

    public function calculateDiscount(float $subtotal): float
    {
        if ($subtotal < $this->minimum_order_amount) return 0;

        return match($this->type) {
            'percentage' => round($subtotal * ($this->discount_value / 100), 2),
            'fixed_amount' => min((float)$this->discount_value, $subtotal),
            default => 0,
        };
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function outlet(): BelongsTo
    {
        return $this->belongsTo(Outlet::class);
    }
}
