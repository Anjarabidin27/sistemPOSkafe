<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasUuids;

    protected $fillable = [
        'merchant_id', 'outlet_id', 'table_id', 'customer_id', 'kasir_id',
        'order_number', 'order_type', 'status',
        'subtotal', 'discount_amount', 'tax_amount', 'service_charge_amount', 'grand_total',
        'promotion_id', 'points_redeemed', 'notes', 'cancellation_reason',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'service_charge_amount' => 'decimal:2',
        'grand_total' => 'decimal:2',
    ];

    protected static function booted()
    {
        static::updated(function (Order $order) {
            // Jika pesanan selesai, dan ada customer, tambahkan poin reward.
            // Contoh sederhana: 1 poin per Rp 1.000 belanja.
            if ($order->isDirty('status') && $order->status === 'completed' && $order->customer_id) {
                $earnedPoints = floor($order->grand_total / 1000);
                if ($earnedPoints > 0) {
                    $order->customer()->increment('points_balance', $earnedPoints);
                }
            }
        });
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function kasir(): BelongsTo
    {
        return $this->belongsTo(User::class, 'kasir_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    public function promotion(): BelongsTo
    {
        return $this->belongsTo(Promotion::class);
    }

    public function outlet(): BelongsTo
    {
        return $this->belongsTo(Outlet::class);
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, ['created', 'confirmed']);
    }

    public static function generateOrderNumber(): string
    {
        return 'ORD-' . strtoupper(uniqid());
    }
}
