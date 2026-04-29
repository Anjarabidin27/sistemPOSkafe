<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Table extends Model
{
    use HasUuids;

    protected $fillable = [
        'merchant_id', 'outlet_id', 'table_number', 'capacity',
        'qr_code_url', 'qr_token', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function outlet(): BelongsTo
    {
        return $this->belongsTo(Outlet::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function getQrUrl(): string
    {
        $appUrl = config('app.url');
        $slug = $this->merchant->slug;
        return "{$appUrl}/{$slug}/table/{$this->qr_token}";
    }

    public function regenerateQrToken(): void
    {
        $this->update(['qr_token' => Str::random(32)]);
    }
}
