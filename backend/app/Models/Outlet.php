<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Outlet extends Model
{
    use HasUuids;

    protected $fillable = [
        'merchant_id', 'name', 'address', 'phone',
        'is_primary', 'status', 'activated_at', 'deactivated_at',
    ];

    protected $casts = [
        'is_primary'     => 'boolean',
        'activated_at'   => 'datetime',
        'deactivated_at' => 'datetime',
    ];

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
