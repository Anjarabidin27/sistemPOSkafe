<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Add missing columns required by Phase 2+ features:
 * - orders.rating         — customer star rating (1-5) after order completed
 * - merchants.slug        — URL-friendly identifier for public routes
 * - tables.qr_token alias — already used as qr_token, just ensuring index
 */
return new class extends Migration
{
    public function up(): void
    {
        // Add rating to orders
        if (!Schema::hasColumn('orders', 'rating')) {
            Schema::table('orders', function (Blueprint $table) {
                $table->tinyInteger('rating')->nullable()->after('notes')
                    ->comment('Customer rating 1-5 stars after order completed');
            });
        }

        // Add slug to merchants if not exists
        if (!Schema::hasColumn('merchants', 'slug')) {
            Schema::table('merchants', function (Blueprint $table) {
                $table->string('slug')->nullable()->unique()->after('name')
                    ->comment('URL-friendly identifier, e.g. kafe-budi');
            });

            // Auto-generate slug from existing merchant names
            \DB::table('merchants')->get()->each(function ($merchant) {
                $base = \Str::slug($merchant->name);
                $slug = $base;
                $i = 1;
                while (\DB::table('merchants')->where('slug', $slug)->where('id', '!=', $merchant->id)->exists()) {
                    $slug = $base . '-' . $i++;
                }
                \DB::table('merchants')->where('id', $merchant->id)->update(['slug' => $slug]);
            });

            // Make slug not-nullable after backfill
            Schema::table('merchants', function (Blueprint $table) {
                $table->string('slug')->nullable(false)->change();
            });
        }
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('rating');
        });
        Schema::table('merchants', function (Blueprint $table) {
            $table->dropColumn('slug');
        });
    }
};
