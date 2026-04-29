<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tambah outlet_id ke Users (untuk Kasir)
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'outlet_id')) {
                $table->uuid('outlet_id')->nullable()->after('merchant_id');
                $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('set null');
            }
        });

        // 2. Tambah outlet_id ke Tables (Meja per outlet)
        Schema::table('tables', function (Blueprint $table) {
            if (!Schema::hasColumn('tables', 'outlet_id')) {
                $table->uuid('outlet_id')->nullable()->after('merchant_id');
                $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('cascade');
            }
        });

        // 3. Tambah outlet_id ke Orders
        Schema::table('orders', function (Blueprint $table) {
            if (!Schema::hasColumn('orders', 'outlet_id')) {
                $table->uuid('outlet_id')->nullable()->after('merchant_id');
                $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('set null');
            }
        });

        // 4. Tambah outlet_id & Voucher code ke Promotions
        Schema::table('promotions', function (Blueprint $table) {
            if (!Schema::hasColumn('promotions', 'code')) {
                $table->string('code')->nullable()->after('merchant_id'); // untuk kode voucher
            }
            if (!Schema::hasColumn('promotions', 'outlet_id')) {
                $table->uuid('outlet_id')->nullable()->after('merchant_id'); // promo per outlet
                $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('cascade');
            }
            
            // Unique constraint might need check too, but let's assume if columns created, we can add it
            // Actually unique constraint will error if it exists.
        });

        // 5. Tambah outlet_id ke Inventory Logs
        Schema::table('inventory_logs', function (Blueprint $table) {
            if (!Schema::hasColumn('inventory_logs', 'outlet_id')) {
                $table->uuid('outlet_id')->nullable()->after('merchant_id');
                $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('cascade');
            }
        });

        // 6. Tambah outlet_id ke Expenses
        Schema::table('expenses', function (Blueprint $table) {
            if (!Schema::hasColumn('expenses', 'outlet_id')) {
                $table->uuid('outlet_id')->nullable()->after('merchant_id');
                $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('set null');
            }
        });
    }

    public function down(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            $table->dropForeign(['outlet_id']);
            $table->dropColumn('outlet_id');
        });
        Schema::table('inventory_logs', function (Blueprint $table) {
            $table->dropForeign(['outlet_id']);
            $table->dropColumn('outlet_id');
        });
        Schema::table('promotions', function (Blueprint $table) {
            $table->dropUnique(['merchant_id', 'code']);
            $table->dropForeign(['outlet_id']);
            $table->dropColumn(['code', 'outlet_id']);
        });
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['outlet_id']);
            $table->dropColumn('outlet_id');
        });
        Schema::table('tables', function (Blueprint $table) {
            $table->dropForeign(['outlet_id']);
            $table->dropColumn('outlet_id');
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['outlet_id']);
            $table->dropColumn('outlet_id');
        });
    }
};
