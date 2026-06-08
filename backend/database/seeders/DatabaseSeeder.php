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

            // Landing Page Configs (Editable by Super Admin)
            ['key' => 'landing_promo_badge',          'label' => 'Landing Page: Promo Badge',      'value' => null, 'text_value' => 'Sistem POS & Operasional Restoran No. 1'],
            ['key' => 'landing_headline',             'label' => 'Landing Page: Headline',         'value' => null, 'text_value' => 'Kelola Bisnis F&B Lebih Efisien dengan Sistem Kasir Pintar'],
            ['key' => 'landing_description',          'label' => 'Landing Page: Deskripsi Hero',   'value' => null, 'text_value' => 'KasirQ menyederhanakan transaksi kasir, mengelola pemesanan meja secara digital, mengotomatiskan alur dapur, serta melacak ketersediaan stok bahan baku dalam satu platform berbasis cloud.'],
            ['key' => 'landing_starter_price',        'label' => 'Landing Page: Starter Price',    'value' => 239000],
            ['key' => 'landing_pro_price',            'label' => 'Landing Page: Pro Price',        'value' => 479000],
            ['key' => 'landing_outlet_price',         'label' => 'Landing Page: Add Outlet Price', 'value' => 150000],
            ['key' => 'landing_delivery_price',       'label' => 'Landing Page: Add Delivery Price','value' => 99000],
            ['key' => 'landing_crm_price',            'label' => 'Landing Page: Add CRM Price',     'value' => 149000],
            ['key' => 'landing_accounting_price',     'label' => 'Landing Page: Add Accounting Price','value' => 129000],

            // Landing Page Retail Configs
            ['key' => 'landing_retail_headline',      'label' => 'Landing Page: Ritel Headline',   'value' => null, 'text_value' => 'Sistem POS Ritel Modern & Kelola Stok Inventaris Toko Lebih Akurat'],
            ['key' => 'landing_retail_description',   'label' => 'Landing Page: Ritel Deskripsi',  'value' => null, 'text_value' => 'KasirQ Ritel membantu pencatatan transaksi barcode kasir cepat, sinkronisasi stok eceran & grosir otomatis, laporan laba rugi instan, serta loyalty poin untuk retensi pelanggan setia Anda.'],
            ['key' => 'landing_retail_starter_price', 'label' => 'Landing Page: Ritel Starter Price','value' => 199000],
            ['key' => 'landing_retail_pro_price',     'label' => 'Landing Page: Ritel Pro Price',    'value' => 399000],
            ['key' => 'landing_retail_outlet_price',  'label' => 'Landing Page: Ritel Add Outlet',   'value' => 120000],
            ['key' => 'landing_retail_ecommerce_price','label' => 'Landing Page: Ritel Add E-Commerce','value' => 59000],
            ['key' => 'landing_retail_grosir_price',  'label' => 'Landing Page: Ritel Add Grosir',   'value' => 79000],
            ['key' => 'landing_retail_accounting_price','label' => 'Landing Page: Ritel Add Accounting','value' => 89000],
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
            'promo_banners' => [
                [
                    'title' => 'Diskon Spesial 25% Hari Ini! 🎉',
                    'description' => 'Khusus pemesanan lewat scan QR meja hari ini. Gunakan kode kupon BUDIHEBAT saat pembayaran di kasir untuk potongan 25%!',
                    'image_url' => 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
                ]
            ]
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

        // Meja 1–8 (Stable Hardcoded Tokens)
        $customerAppUrl = rtrim(env('CUSTOMER_APP_URL', 'http://localhost:5174'), '/');
        $stableTokens = [
            1 => 'uMn3QlglKyLDABj0R9CniPvMVQokqOfd',
            2 => 'aHzApLrCthF0tEhefkaE42ijoMPBPzpr',
            3 => 'g4qdcoUngZpew4Ytl6RRboCrZcW47W6T',
            4 => 'fK6iAAEcYhvJyr8uwcDg4u8mfvIn0RbL',
            5 => 'VDIEYyOti0NewJGZMVLik8sAz7Tx35PG',
            6 => 'MmJiKK9Ljuy09aoqGpW7bKSH5QRu9p71',
            7 => 'ebqjsNGwxKPeHnLYaDlO7X4he2T4zDgG',
            8 => 'XLkAhFXRrcvmWfbEd2hNjie946e05tsy',
        ];
        $tables = [];
        for ($i = 1; $i <= 8; $i++) {
            $token = $stableTokens[$i];
            $table = $merchant->tables()->create([
                'table_number' => (string) $i,
                'capacity'     => 4,
                'qr_token'     => $token,
                'qr_code_url'  => "{$customerAppUrl}/kafe-budi-yk/{$token}",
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
            [
                'category_id' => $minuman->id, 
                'name' => 'Kopi Susu', 
                'price' => 25000, 
                'labels' => ['best_seller'], 
                'description' => 'Kopi susu segar dengan oat milk',
                'photo_url' => 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $minuman->id, 
                'name' => 'Es Matcha Latte', 
                'price' => 28000, 
                'labels' => ['new'], 
                'description' => 'Matcha premium grade asal Jepang',
                'photo_url' => 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $minuman->id, 
                'name' => 'Americano', 
                'price' => 20000, 
                'labels' => [], 
                'description' => 'Espresso double shot dengan air panas',
                'photo_url' => 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $minuman->id, 
                'name' => 'Lemon Tea', 
                'price' => 15000, 
                'labels' => [], 
                'description' => 'Teh lemon segar dingin',
                'photo_url' => 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $minuman->id, 
                'name' => 'Es Kopi Gula Aren', 
                'price' => 22000, 
                'labels' => ['recommended'], 
                'description' => 'Espresso dengan susu segar dan gula aren cair premium',
                'photo_url' => 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $minuman->id, 
                'name' => 'Avocado Coffee', 
                'price' => 30000, 
                'labels' => [], 
                'description' => 'Jus alpukat mentega segar disiram espresso shot dan es krim cokelat',
                'photo_url' => 'https://images.unsplash.com/photo-1594911774802-8822a707cff3?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $minuman->id, 
                'name' => 'Thai Tea Boba', 
                'price' => 24000, 
                'labels' => [], 
                'description' => 'Teh Thailand autentik dipadu susu kental manis dan boba kenyal',
                'photo_url' => 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $makanan->id, 
                'name' => 'Nasi Goreng Spesial', 
                'price' => 35000, 
                'labels' => ['best_seller'], 
                'description' => 'Nasi goreng dengan telur mata sapi dan ayam',
                'photo_url' => 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $makanan->id, 
                'name' => 'Toast Avocado', 
                'price' => 32000, 
                'labels' => ['recommended'], 
                'description' => 'Roti sourdough dengan alpukat dan telur poached',
                'photo_url' => 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $makanan->id, 
                'name' => 'Pasta Aglio Olio', 
                'price' => 38000, 
                'labels' => [], 
                'description' => 'Pasta dengan bawang putih dan olive oil',
                'photo_url' => 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $makanan->id, 
                'name' => 'Mie Goreng Jawa', 
                'price' => 28000, 
                'labels' => ['new'], 
                'description' => 'Mie basah tradisional dengan bumbu kemiri, telur, dan suwiran ayam',
                'photo_url' => 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $makanan->id, 
                'name' => 'Ayam Goreng Kalasan', 
                'price' => 36000, 
                'labels' => [], 
                'description' => 'Ayam goreng khas Kalasan dengan kremesan gurih dan sambal bawang pedas',
                'photo_url' => 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $makanan->id, 
                'name' => 'Sate Ayam Madura', 
                'price' => 34000, 
                'labels' => [], 
                'description' => 'Sate daging ayam pilihan disajikan dengan bumbu kacang gurih dan lontong',
                'photo_url' => 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $snack->id,   
                'name' => 'French Fries', 
                'price' => 22000, 
                'labels' => [], 
                'description' => 'Kentang goreng crispy dengan saus',
                'photo_url' => 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $snack->id,   
                'name' => 'Croissant Butter', 
                'price' => 18000, 
                'labels' => [], 
                'description' => 'Croissant segar oven',
                'photo_url' => 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $snack->id,   
                'name' => 'Pisang Goreng Keju', 
                'price' => 18000, 
                'labels' => ['best_seller'], 
                'description' => 'Pisang kepok goreng krispi disiram susu kental manis dan parutan keju cheddar',
                'photo_url' => 'https://images.unsplash.com/photo-1568254183919-78a4f43a2877?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $snack->id,   
                'name' => 'Cireng Bumbu Rujak', 
                'price' => 15000, 
                'labels' => [], 
                'description' => 'Cireng kenyal hangat disajikan dengan bumbu rujak pedas manis segar',
                'photo_url' => 'https://images.unsplash.com/photo-1624300603538-1207400f4116?auto=format&fit=crop&w=600&q=80'
            ],
            [
                'category_id' => $snack->id,   
                'name' => 'Roti Bakar Cokelat', 
                'price' => 20000, 
                'labels' => [], 
                'description' => 'Roti tawar bakar dengan isian mentega dan taburan meses cokelat melimpah',
                'photo_url' => 'https://images.unsplash.com/photo-1584776296944-ab6fb57b0bdd?auto=format&fit=crop&w=600&q=80'
            ],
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
