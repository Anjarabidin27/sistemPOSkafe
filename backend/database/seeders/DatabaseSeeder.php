<?php

namespace Database\Seeders;

use App\Models\Merchant;
use App\Models\MerchantSubscription;
use App\Models\PlatformPricing;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ─── 1. Subscription Plans ───────────────────────────────────────────
        $starter = SubscriptionPlan::create([
            'name'          => 'Starter',
            'billing_cycle' => 'monthly',
            'price'         => 150000,
            'features'      => ['1 outlet', 'maks 50 meja', 'analytics dasar'],
            'is_active'     => true,
        ]);
        $growth = SubscriptionPlan::create([
            'name'          => 'Growth',
            'billing_cycle' => 'monthly',
            'price'         => 350000,
            'features'      => ['3 outlet', 'analytics lengkap', 'promo engine'],
            'is_active'     => true,
        ]);
        SubscriptionPlan::create([
            'name'          => 'Pro',
            'billing_cycle' => 'monthly',
            'price'         => 750000,
            'features'      => ['outlet tidak terbatas', 'prioritas support', 'akses API'],
            'is_active'     => true,
        ]);

        // ─── 2. Platform Pricing ─────────────────────────────────────────────
        $pricingItems = [
            ['key' => 'subscription_starter_monthly', 'label' => 'Paket Starter (per bulan)',      'value' => 150000],
            ['key' => 'subscription_growth_monthly',  'label' => 'Paket Growth (per bulan)',       'value' => 350000],
            ['key' => 'subscription_pro_monthly',     'label' => 'Paket Pro (per bulan)',          'value' => 750000],
            ['key' => 'outlet_addon_monthly',         'label' => 'Biaya tambahan per outlet/bulan','value' => 75000],
            ['key' => 'payg_fee_percentage',          'label' => 'PAYG: % biaya per transaksi',   'value' => 1.0],
        ];
        foreach ($pricingItems as $item) {
            PlatformPricing::create([...$item, 'currency' => 'IDR']);
        }

        // ─── 3. Super Admin ──────────────────────────────────────────────────
        $superAdmin = User::create([
            'merchant_id'   => null,
            'name'          => 'Super Admin',
            'email'         => 'admin@smartpos.id',
            'password_hash' => Hash::make('password'),
            'role'          => 'super_admin',
            'is_active'     => true,
        ]);

        // ─── 4. Demo Merchant — "Kafe Budi Yogyakarta" ───────────────────────
        $merchant = Merchant::create([
            'name'        => 'Kafe Budi Yogyakarta',
            'slug'        => 'kafe-budi-yk',
            'legal_name'  => 'CV Kafe Budi',
            'email'       => 'owner@kafebudi.id',
            'phone'       => '08123456789',
            'address'     => 'Jl. Malioboro No. 45, Yogyakarta',
            'brand_color' => '#F97316',
            'timezone'    => 'Asia/Jakarta',
            'status'      => 'active',
        ]);

        // Owner
        $owner = User::create([
            'merchant_id'   => $merchant->id,
            'name'          => 'Budi Santoso',
            'email'         => 'owner@kafebudi.id',
            'password_hash' => Hash::make('password'),
            'role'          => 'owner',
            'is_active'     => true,
        ]);

        // Kasir
        User::create([
            'merchant_id'   => $merchant->id,
            'name'          => 'Siti Rahayu',
            'email'         => 'kasir@kafebudi.id',
            'password_hash' => Hash::make('password'),
            'role'          => 'kasir',
            'is_active'     => true,
        ]);

        // Outlet utama
        $merchant->outlets()->create([
            'name'        => 'Kafe Budi - Malioboro',
            'is_primary'  => true,
            'status'      => 'active',
            'activated_at'=> now(),
        ]);

        // Subscription aktif
        MerchantSubscription::create([
            'merchant_id'  => $merchant->id,
            'plan_id'      => $growth->id,
            'status'       => 'active',
            'starts_at'    => now(),
            'expires_at'   => now()->addMonths(1),
        ]);

        // Meja 1–8
        $tables = [];
        for ($i = 1; $i <= 8; $i++) {
            $token = Str::random(32);
            $table = $merchant->tables()->create([
                'table_number' => (string) $i,
                'capacity'     => 4,
                'qr_token'     => $token,
                'qr_code_url'  => "http://localhost:5174/kafe-budi-yk/{$token}",
                'is_active'    => true,
            ]);
            $tables[] = $table;
        }

        // Kategori menu
        $minuman = $merchant->categories()->create(['name' => 'Minuman', 'sort_order' => 1, 'color' => '#3B82F6']);
        $makanan = $merchant->categories()->create(['name' => 'Makanan', 'sort_order' => 2, 'color' => '#F97316']);
        $snack   = $merchant->categories()->create(['name' => 'Snack',   'sort_order' => 3, 'color' => '#8B5CF6']);

        // Menu items
        $menuItems = [
            ['category_id' => $minuman->id, 'name' => 'Kopi Susu', 'price' => 25000, 'labels' => ['best_seller'], 'description' => 'Kopi susu segar dengan oat milk'],
            ['category_id' => $minuman->id, 'name' => 'Es Matcha Latte', 'price' => 28000, 'labels' => ['new'], 'description' => 'Matcha premium grade asal Jepang'],
            ['category_id' => $minuman->id, 'name' => 'Americano', 'price' => 20000, 'labels' => [], 'description' => 'Espresso double shot dengan air panas'],
            ['category_id' => $minuman->id, 'name' => 'Lemon Tea', 'price' => 15000, 'labels' => [], 'description' => 'Teh lemon segar dingin'],
            ['category_id' => $makanan->id, 'name' => 'Nasi Goreng Spesial', 'price' => 35000, 'labels' => ['best_seller'], 'description' => 'Nasi goreng dengan telur mata sapi dan ayam'],
            ['category_id' => $makanan->id, 'name' => 'Toast Avocado', 'price' => 32000, 'labels' => ['recommended'], 'description' => 'Roti sourdough dengan alpukat dan telur poached'],
            ['category_id' => $makanan->id, 'name' => 'Pasta Aglio Olio', 'price' => 38000, 'labels' => [], 'description' => 'Pasta dengan bawang putih dan olive oil'],
            ['category_id' => $snack->id,   'name' => 'French Fries', 'price' => 22000, 'labels' => [], 'description' => 'Kentang goreng crispy dengan saus'],
            ['category_id' => $snack->id,   'name' => 'Croissant Butter', 'price' => 18000, 'labels' => [], 'description' => 'Croissant segar oven'],
        ];

        foreach ($menuItems as $idx => $item) {
            $merchant->menuItems()->create([
                ...$item,
                'is_available' => true,
                'sort_order'   => $idx + 1,
            ]);
        }

        echo "\n✅ Seeder selesai!\n";
        echo "   Super Admin : admin@smartpos.id / password\n";
        echo "   Owner       : owner@kafebudi.id / password\n";
        echo "   Kasir       : kasir@kafebudi.id / password\n";
        echo "   Merchant    : kafe-budi-yk\n";
        echo "   Meja        : 8 meja dengan QR token\n";
        echo "   Menu        : 9 item (3 kategori)\n\n";
    }
}
