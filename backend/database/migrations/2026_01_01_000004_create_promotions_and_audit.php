<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // PROMOTIONS
        Schema::create('promotions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('name');
            $table->text('description')->nullable();
            $table->enum('type', ['percentage', 'fixed_amount', 'bundle']);
            $table->decimal('discount_value', 15, 2);
            $table->decimal('minimum_order_amount', 15, 2)->default(0);
            $table->integer('max_total_uses')->nullable();
            $table->integer('max_per_customer')->nullable();
            $table->json('applicable_item_ids')->nullable();
            $table->boolean('apply_to_all_items')->default(true);
            $table->enum('target', ['all', 'segment'])->default('all');
            $table->enum('status', ['active', 'inactive', 'expired'])->default('active');
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // CUSTOMER_SEGMENTS
        Schema::create('customer_segments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('name');
            $table->json('conditions'); // aturan segmentasi
            $table->integer('matched_customer_count')->default(0);
            $table->timestamp('last_calculated_at')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // SEGMENT_PROMOTIONS — many-to-many: segment ↔ promotion
        Schema::create('segment_promotions', function (Blueprint $table) {
            $table->uuid('segment_id');
            $table->uuid('promotion_id');
            $table->timestamps();

            $table->primary(['segment_id', 'promotion_id']);
            $table->foreign('segment_id')->references('id')->on('customer_segments')->onDelete('cascade');
            $table->foreign('promotion_id')->references('id')->on('promotions')->onDelete('cascade');
        });

        // SEGMENT_CUSTOMERS — keanggotaan yang sudah dihitung, diperbarui nightly
        Schema::create('segment_customers', function (Blueprint $table) {
            $table->uuid('segment_id');
            $table->uuid('customer_id');
            $table->timestamp('added_at')->useCurrent();

            $table->primary(['segment_id', 'customer_id']);
            $table->foreign('segment_id')->references('id')->on('customer_segments')->onDelete('cascade');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        // PROMOTION_USAGES — lacak setiap penggunaan promo
        Schema::create('promotion_usages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('promotion_id');
            $table->uuid('order_id');
            $table->uuid('customer_id')->nullable();
            $table->decimal('discount_applied', 15, 2);
            $table->timestamp('used_at')->useCurrent();
            $table->timestamps();

            $table->foreign('promotion_id')->references('id')->on('promotions')->onDelete('cascade');
            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('set null');
        });

        // AUDIT_LOGS — catatan permanen semua mutasi data
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id')->nullable();
            $table->uuid('merchant_id')->nullable();
            $table->string('action'); // e.g. created, updated, deleted
            $table->string('entity_type'); // e.g. Order, MenuItem
            $table->uuid('entity_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address')->nullable();
            $table->timestamps();

            $table->index(['entity_type', 'entity_id']);
            $table->index('merchant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('promotion_usages');
        Schema::dropIfExists('segment_customers');
        Schema::dropIfExists('segment_promotions');
        Schema::dropIfExists('customer_segments');
        Schema::dropIfExists('promotions');
    }
};
