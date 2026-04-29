<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // CUSTOMERS — profil customer per merchant (OTP-based)
        Schema::create('customers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('phone_number');
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->timestamp('last_visit_at')->nullable();
            $table->integer('total_orders')->default(0);
            $table->decimal('total_spend', 15, 2)->default(0);
            $table->timestamps();

            $table->unique(['merchant_id', 'phone_number']);
            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // TABLES — meja fisik
        Schema::create('tables', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('table_number');
            $table->integer('capacity')->nullable();
            $table->string('qr_code_url')->nullable();
            $table->string('qr_token')->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // CATEGORIES — kategori menu
        Schema::create('categories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('name');
            $table->string('icon')->nullable();
            $table->string('color')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // MENU_ITEMS — item menu
        Schema::create('menu_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->uuid('category_id')->nullable();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 15, 2);
            $table->string('photo_url')->nullable();
            $table->json('labels')->nullable(); // ["best_seller","new"]
            $table->boolean('is_available')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
            $table->foreign('category_id')->references('id')->on('categories')->onDelete('set null');
        });

        // OTP_SESSIONS — ephemeral, terpisah dari customers
        Schema::create('otp_sessions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('phone_number');
            $table->uuid('merchant_id');
            $table->string('otp_code');
            $table->integer('attempt_count')->default(0);
            $table->boolean('is_verified')->default(false);
            $table->timestamp('expires_at');
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('otp_sessions');
        Schema::dropIfExists('menu_items');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('tables');
        Schema::dropIfExists('customers');
    }
};
