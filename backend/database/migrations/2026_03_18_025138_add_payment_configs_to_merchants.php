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
        Schema::table('merchants', function (Blueprint $table) {
            $table->string('bank_name')->nullable()->after('brand_color');
            $table->string('bank_account_no')->nullable()->after('bank_name');
            $table->string('bank_account_name')->nullable()->after('bank_account_no');
            $table->boolean('is_qris_enabled')->default(true)->after('bank_account_name');
            $table->boolean('is_cash_enabled')->default(true)->after('is_qris_enabled');
            $table->boolean('is_transfer_enabled')->default(false)->after('is_cash_enabled');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('merchants', function (Blueprint $table) {
            //
        });
    }
};
