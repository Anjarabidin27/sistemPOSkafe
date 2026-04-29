<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Tambahan kolom stok di menu_items
        Schema::table('menu_items', function (Blueprint $table) {
            $table->decimal('stock_quantity', 15, 2)->default(0)->after('price');
            $table->boolean('track_stock')->default(false)->after('stock_quantity');
            $table->decimal('low_stock_threshold', 15, 2)->default(0)->after('track_stock');
        });

        // 2. Tambahan kolom poin di customers
        Schema::table('customers', function (Blueprint $table) {
            $table->integer('points_balance')->default(0)->after('total_spend');
        });

        // 3. Tabel EXPENSES — Pengeluaran operasional (Gaji, Listrik, Sewa, Bahan Baku)
        Schema::create('expenses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('title');
            $table->string('category'); // labor, utility, rent, supplies, other
            $table->decimal('amount', 15, 2);
            $table->text('notes')->nullable();
            $table->date('expense_date');
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // 4. Tabel INVENTORY_LOGS — Riwayat stok (Stok Masuk, Penjualan, Adjustment)
        Schema::create('inventory_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->uuid('menu_item_id');
            $table->uuid('user_id')->nullable(); // Siapa yang ubah
            $table->string('type'); // in, out, adjustment, sale
            $table->decimal('quantity', 15, 2);
            $table->decimal('stock_after', 15, 2);
            $table->string('reference_type')->nullable(); // order, expense
            $table->uuid('reference_id')->nullable();
            $table->string('note')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
            $table->foreign('menu_item_id')->references('id')->on('menu_items')->onDelete('cascade');
        });

        // 5. Tabel LOYALTY_LOGS — Riwayat poin customer
        Schema::create('loyalty_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->uuid('customer_id');
            $table->uuid('order_id')->nullable();
            $table->string('type'); // earn, redeem, adjustment
            $table->integer('points');
            $table->integer('balance_after');
            $table->string('description')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('loyalty_logs');
        Schema::dropIfExists('inventory_logs');
        Schema::dropIfExists('expenses');

        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn('points_balance');
        });

        Schema::table('menu_items', function (Blueprint $table) {
            $table->dropColumn(['stock_quantity', 'track_stock', 'low_stock_threshold']);
        });
    }
};
