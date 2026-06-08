<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // MERCHANTS — tenant root
        Schema::create('merchants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('legal_name')->nullable();
            $table->string('logo_url')->nullable();
            $table->text('address')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('brand_color')->default('#6366F1');
            $table->string('timezone')->default('Asia/Jakarta');
            $table->enum('status', ['active', 'inactive', 'trial'])->default('trial');
            $table->timestamps();
        });

        // SUBSCRIPTION_PLANS — platform-level plans (tidak per tenant)
        Schema::create('subscription_plans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->enum('billing_cycle', ['monthly', 'quarterly', 'annual']);
            $table->decimal('price', 15, 2);
            $table->json('features')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // MERCHANT_SUBSCRIPTIONS
        Schema::create('merchant_subscriptions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->uuid('plan_id');
            $table->enum('status', ['trial', 'active', 'expired', 'cancelled'])->default('trial');
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->string('payment_reference')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
            $table->foreign('plan_id')->references('id')->on('subscription_plans');
        });

        // OUTLETS — lokasi fisik merchant
        Schema::create('outlets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->string('name');
            $table->text('address')->nullable();
            $table->string('phone')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamp('activated_at')->nullable();
            $table->timestamp('deactivated_at')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
        });

        // OUTLET_ADDONS — biaya tambahan per outlet non-primary
        Schema::create('outlet_addons', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('merchant_id');
            $table->uuid('outlet_id');
            $table->uuid('subscription_id');
            $table->decimal('monthly_fee', 15, 2);
            $table->enum('status', ['active', 'cancelled'])->default('active');
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();

            $table->foreign('merchant_id')->references('id')->on('merchants')->onDelete('cascade');
            $table->foreign('outlet_id')->references('id')->on('outlets')->onDelete('cascade');
            $table->foreign('subscription_id')->references('id')->on('merchant_subscriptions')->onDelete('cascade');
        });

        // PLATFORM_PRICING — harga platform dikontrol Super Admin
        Schema::create('platform_pricing', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('key')->unique(); // e.g. subscription_starter_monthly
            $table->string('label');
            $table->decimal('value', 15, 2)->nullable();
            $table->text('text_value')->nullable();
            $table->string('currency')->default('IDR');
            $table->text('notes')->nullable();
            $table->uuid('updated_by')->nullable(); // user id super admin
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_pricing');
        Schema::dropIfExists('outlet_addons');
        Schema::dropIfExists('outlets');
        Schema::dropIfExists('merchant_subscriptions');
        Schema::dropIfExists('subscription_plans');
        Schema::dropIfExists('merchants');
    }
};
