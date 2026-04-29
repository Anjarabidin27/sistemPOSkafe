<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class OtpSession extends Model
{
    use HasUuids;

    protected $fillable = [
        'phone_number', 'merchant_id', 'otp_code',
        'attempt_count', 'is_verified', 'expires_at',
    ];

    protected $casts = [
        'is_verified' => 'boolean',
        'expires_at' => 'datetime',
    ];

    public function isExpired(): bool
    {
        return now()->greaterThan($this->expires_at);
    }

    public function isMaxAttempts(): bool
    {
        return $this->attempt_count >= 3;
    }
}
