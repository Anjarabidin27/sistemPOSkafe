<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Merchant extends Model
{
    use HasUuids;

    protected $fillable = [
        'name', 'slug', 'legal_name', 'logo_url', 'banner_url',
        'address', 'phone', 'email', 'brand_color',
        'timezone', 'status',
        'bank_name', 'bank_account_no', 'bank_account_name',
        'is_qris_enabled', 'is_cash_enabled', 'is_transfer_enabled', 'qris_image_url',
        'tax_rate', 'service_charge_rate',
        'is_tax_enabled', 'is_service_charge_enabled',
        'theme', 'promo_banners', 'app_customization',
    ];

    protected $casts = [
        'status' => 'string',
        'is_qris_enabled' => 'boolean',
        'is_cash_enabled' => 'boolean',
        'is_transfer_enabled' => 'boolean',
        'tax_rate' => 'float',
        'service_charge_rate' => 'float',
        'is_tax_enabled' => 'boolean',
        'is_service_charge_enabled' => 'boolean',
        'promo_banners' => 'array',
        'app_customization' => 'array',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }

    public function tables(): HasMany
    {
        return $this->hasMany(Table::class);
    }

    public function categories(): HasMany
    {
        return $this->hasMany(Category::class);
    }

    public function menuItems(): HasMany
    {
        return $this->hasMany(MenuItem::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function promotions(): HasMany
    {
        return $this->hasMany(Promotion::class);
    }

    public function subscription(): HasOne
    {
        return $this->hasOne(MerchantSubscription::class)->latestOfMany();
    }

    public function outlets(): HasMany
    {
        return $this->hasMany(Outlet::class);
    }

    public function hasActiveSubscription(): bool
    {
        $sub = $this->subscription;
        return $sub && in_array($sub->status, ['trial', 'active']);
    }
}
