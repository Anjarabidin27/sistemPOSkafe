<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    use HasUuids;

    protected $fillable = [
        'merchant_id', 'phone_number', 'name', 'email',
        'last_visit_at', 'total_orders', 'total_spend', 'points_balance',
    ];

    protected $casts = [
        'last_visit_at' => 'datetime',
        'total_spend' => 'decimal:2',
        'points_balance' => 'integer',
    ];

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
