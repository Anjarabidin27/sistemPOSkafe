<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ORDERS
        Schema::create('orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->uuid('table_id')->nullable();
            $table->uuid('customer_id')->nullable();
            $table->uuid('kasir_id')->nullable(); // nullable jika order dari customer QR
            $table->string('order_number')->unique();
            $table->enum('order_type', ['dine_in', 'takeaway'])->default('dine_in');
            $table->enum('status', ['created', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'])->default('created');
            $table->decimal('subtotal', 15, 2)->default(0);
            $table->decimal('discount_amount', 15, 2)->default(0);
            $table->decimal('tax_amount', 15, 2)->default(0);
            $table->decimal('grand_total', 15, 2)->default(0);
            $table->uuid('promotion_id')->nullable();
            $table->text('notes')->nullable();
            $table->string('cancellation_reason')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
            $table->foreign('table_id')->references('id')->on('tables')->onDelete('set null');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('set null');
            $table->foreign('kasir_id')->references('id')->on('users')->onDelete('set null');
        });

        // ORDER_ITEMS — baris item per pesanan dengan price snapshot
        Schema::create('order_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('order_id');
            $table->uuid('menu_item_id')->nullable();
            $table->string('item_name_snapshot'); // nama saat order dibuat
            $table->decimal('item_price_snapshot', 15, 2); // harga saat order dibuat
            $table->integer('quantity');
            $table->text('notes')->nullable();
            $table->decimal('subtotal', 15, 2);
            $table->timestamps();

            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
            $table->foreign('menu_item_id')->references('id')->on('menu_items')->onDelete('set null');
        });

        // PAYMENTS — satu record per order
        Schema::create('payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('order_id')->unique();
            $table->enum('method', ['cash', 'qris', 'bank_transfer']);
            $table->enum('status', ['pending', 'completed', 'expired', 'failed'])->default('pending');
            $table->decimal('amount', 15, 2);
            $table->decimal('cash_received', 15, 2)->nullable(); // hanya untuk tunai
            $table->decimal('change_amount', 15, 2)->nullable(); // kembalian
            $table->string('gateway_reference')->nullable(); // ref dari Midtrans/Xendit
            $table->string('gateway_qr_url')->nullable(); // URL QRIS dari gateway
            $table->string('bank_transfer_reference')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('expires_at')->nullable(); // QRIS 15 menit
            $table->timestamps();

            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
