<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PlatformPricing extends Model
{
    use HasUuids;

    protected $table = 'platform_pricing';

    protected $fillable = ['key', 'label', 'value', 'text_value', 'currency', 'notes', 'updated_by'];

    protected $casts = ['value' => 'decimal:2'];
}
