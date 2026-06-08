<?php

use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\SuperAdminController;
use App\Http\Controllers\Api\TableController;
use Illuminate\Support\Facades\Route;

// ─── HEALTH CHECK ────────────────────────────────────────────────────────────
Route::get('/health', fn() => response()->json(['status' => 'ok', 'app' => config('app.name')]));

// ─── PUBLIC: AUTH ─────────────────────────────────────────────────────────────
Route::post('/auth/login',    [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'registerMerchant']);
Route::get('/public/landing-page/configs', [SuperAdminController::class, 'publicConfigs']);

// ─── PUBLIC: OTP Customer ─────────────────────────────────────────────────────
Route::post('/customer/otp/send',   [AuthController::class, 'sendOtp']);
Route::post('/customer/otp/verify', [AuthController::class, 'verifyOtp']);

// ─── PUBLIC: Menu & QR (Customer ordering web-app) ───────────────────────────
Route::get('/public/menu/{merchantSlug}',                [MenuController::class, 'publicMenu']);
Route::get('/public/qr/{merchantSlug}/{qrToken}',        [TableController::class, 'resolveQr']);
Route::post('/public/orders',                            [OrderController::class, 'customerOrder']);
Route::get('/public/orders/{id}/status',                  [OrderController::class, 'publicStatus']);
Route::get('/public/orders/{id}/payment/qris/status',    [PaymentController::class, 'checkQrisStatus']);
Route::post('/public/orders/{id}/payment/qris',          [PaymentController::class, 'publicInitiateQris']);
Route::post('/public/orders/{id}/rating',                [OrderController::class, 'submitRating']);
Route::post('/public/promotions/validate',               [App\Http\Controllers\Api\PromotionController::class, 'publicValidate']);

// ─── PUBLIC: Customer Self-Service (using encrypted customer token) ───────────
Route::get('/public/customers/me/points',  [App\Http\Controllers\Api\CustomerController::class, 'myPoints']);

// ─── PUBLIC: Webhook Payment Gateway ─────────────────────────────────────────
Route::post('/webhooks/payment', [PaymentController::class, 'webhookQris']);

// ─── AUTHENTICATED ────────────────────────────────────────────────────────────
Route::middleware(['auth:sanctum'])->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',      [AuthController::class, 'me']);

    // ─── SUPER ADMIN ─────────────────────────────────────────────────────────
    Route::middleware('role:super_admin')->prefix('super-admin')->group(function () {
        Route::get('/metrics',                  [SuperAdminController::class, 'platformMetrics']);
        Route::get('/merchants',                [SuperAdminController::class, 'merchants']);
        Route::get('/merchants/{id}',           [SuperAdminController::class, 'showMerchant']);
        Route::patch('/merchants/{id}/toggle',          [SuperAdminController::class, 'toggleMerchant']);
        Route::put('/merchants/{id}/subscription',      [SuperAdminController::class, 'updateSubscription']);

        Route::get('/plans',         [SuperAdminController::class, 'plans']);
        Route::post('/plans',        [SuperAdminController::class, 'storePlan']);
        Route::put('/plans/{id}',    [SuperAdminController::class, 'updatePlan']);

        Route::get('/pricing',           [SuperAdminController::class, 'getPricing']);
        Route::put('/pricing/{key}',     [SuperAdminController::class, 'updatePricing']);
    });

    // ─── OWNER + KASIR: Merchant-scoped ──────────────────────────────────────
    Route::middleware(['role:owner,kasir', 'tenant'])->group(function () {

        // ── Menu ──────────────────────────────────────────────────────────────
        Route::get('/categories',           [MenuController::class, 'indexCategories']);
        Route::post('/categories',          [MenuController::class, 'storeCategory']);
        Route::put('/categories/{id}',      [MenuController::class, 'updateCategory']);
        Route::delete('/categories/{id}',   [MenuController::class, 'destroyCategory']);

        Route::get('/menu',                            [MenuController::class, 'index']);
        Route::post('/menu',                           [MenuController::class, 'store']);
        Route::get('/menu/{id}',                       [MenuController::class, 'show']);
        Route::put('/menu/{id}',                       [MenuController::class, 'update']);
        Route::delete('/menu/{id}',                    [MenuController::class, 'destroy']);
        Route::patch('/menu/{id}/toggle-availability', [MenuController::class, 'toggleAvailability']);

        // ── Tables ────────────────────────────────────────────────────────────
        Route::get('/tables',                    [TableController::class, 'index']);
        Route::post('/tables',                   [TableController::class, 'store']);
        Route::put('/tables/{id}',               [TableController::class, 'update']);
        Route::delete('/tables/{id}',            [TableController::class, 'destroy']);
        Route::post('/tables/{id}/regenerate-qr',[TableController::class, 'regenerateQr']);

        // ── Orders ────────────────────────────────────────────────────────────
        Route::get('/orders',            [OrderController::class, 'index']);
        Route::post('/orders',           [OrderController::class, 'store']);
        Route::get('/orders/{id}',       [OrderController::class, 'show']);
        Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);

        // ── Payments ──────────────────────────────────────────────────────────
        Route::post('/orders/{id}/payment/cash',          [PaymentController::class, 'processCash']);
        Route::post('/orders/{id}/payment/qris',          [PaymentController::class, 'initiateQris']);
        Route::get('/orders/{id}/payment/qris/status',    [PaymentController::class, 'checkQrisStatus']);
        Route::post('/orders/{id}/payment/bank-transfer', [PaymentController::class, 'processBankTransfer']);
        Route::post('/orders/{id}/payment/bank-transfer/confirm', [PaymentController::class, 'confirmBankTransfer']);

        // ── CRM: Loyalitas (Owner/Kasir dashboard view) ─────────────────────────
        Route::get('/customers', [\App\Http\Controllers\Api\CustomerController::class, 'index']);
        Route::get('/customers/{id}/points', [\App\Http\Controllers\Api\CustomerController::class, 'showPoints']);

        // ── Shift Laci Kasir ──────────────────────────────────────────────────
        Route::get('/cash-register/current', [App\Http\Controllers\Api\CashRegisterController::class, 'currentShift']);
        Route::post('/cash-register/open',   [App\Http\Controllers\Api\CashRegisterController::class, 'openShift']);
        Route::post('/cash-register/close',  [App\Http\Controllers\Api\CashRegisterController::class, 'closeShift']);
        Route::post('/cash-register/log',    [App\Http\Controllers\Api\CashRegisterController::class, 'addLog']);

        // ── Merchant Settings (kasir butuh ini untuk load tax/service di POS) ──
        Route::get('/merchant/settings',    [App\Http\Controllers\Api\MerchantController::class, 'showSettings']);
        Route::get('/merchant/profile',     [App\Http\Controllers\Api\ProfileController::class, 'getMerchant']);

        // ── Analytics (Owner only) ────────────────────────────────────────────
        Route::middleware('role:owner')->group(function () {
            
            // Outlets
            Route::get('/outlets',              [App\Http\Controllers\Api\OutletController::class, 'index']);
            Route::post('/outlets',             [App\Http\Controllers\Api\OutletController::class, 'store']);
            Route::put('/outlets/{id}',         [App\Http\Controllers\Api\OutletController::class, 'update']);
            Route::delete('/outlets/{id}',      [App\Http\Controllers\Api\OutletController::class, 'destroy']);
            Route::post('/outlets/{id}/primary', [App\Http\Controllers\Api\OutletController::class, 'setPrimary']);

            Route::get('/analytics/dashboard',           [AnalyticsController::class, 'dashboard']);
            Route::get('/analytics/top-items',           [AnalyticsController::class, 'topItems']);
            Route::get('/analytics/transactions/export',  [AnalyticsController::class, 'exportTransactions']);
            Route::get('/analytics/customer-insights',   [AnalyticsController::class, 'customerInsights']);

            // Kasir management
            Route::get('/kasirs',               [AuthController::class, 'listKasir']);
            Route::post('/kasirs',              [AuthController::class, 'createKasir']);
            Route::patch('/kasirs/{id}/toggle', [AuthController::class, 'toggleKasir']);
            Route::delete('/kasirs/{id}',       [AuthController::class, 'deleteKasir']);

            // Settings / Profile (owner only — write operations)
            Route::put('/merchant/profile',      [ProfileController::class, 'updateMerchant']);
            Route::put('/user/profile',          [ProfileController::class, 'updateUser']);
            Route::put('/user/password',         [ProfileController::class, 'changePassword']);

            // Promotions
            Route::apiResource('/promotions', PromotionController::class);
            Route::post('/promotions/{id}/activate',   [PromotionController::class, 'activate']);
            Route::post('/promotions/{id}/deactivate', [PromotionController::class, 'deactivate']);

            // Inventory
            Route::get('/inventory',               [InventoryController::class, 'index']);
            Route::post('/inventory/{id}/adjust',  [InventoryController::class, 'adjustStock']);
            Route::get('/inventory/{id}/history',  [InventoryController::class, 'history']);

            // Expenses
            Route::get('/expenses',    [ExpenseController::class, 'index']);
            Route::post('/expenses',   [ExpenseController::class, 'store']);
            Route::put('/expenses/{id}', [ExpenseController::class, 'update']);
            Route::delete('/expenses/{id}', [ExpenseController::class, 'destroy']);

            // Subscription info (owner lihat status)
            Route::get('/subscription', [SubscriptionController::class, 'show']);

            // Merchant Settings write (owner only — read is in shared owner+kasir scope)
            Route::put('/merchant/settings',    [App\Http\Controllers\Api\MerchantController::class, 'updateSettings']);
            Route::post('/merchant/settings',   [App\Http\Controllers\Api\MerchantController::class, 'updateSettings']);
        });
    });
});
