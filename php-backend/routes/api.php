<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\PdfController;
use App\Http\Controllers\Api\AnalyticsIngestController;
use App\Http\Controllers\Api\AdminAnalyticsController;

Route::get('/health', function () {
    try {
        // Check database connection
        \DB::connection()->getPdo();
        return response()->json([
            'status' => 'healthy',
            'database' => 'connected',
            'timestamp' => now()->toISOString(),
            'service' => 'invo-backend'
        ], 200);
    } catch (\Exception $e) {
        return response()->json([
            'status' => 'unhealthy',
            'database' => 'disconnected',
            'error' => $e->getMessage(),
            'timestamp' => now()->toISOString(),
            'service' => 'invo-backend'
        ], 503);
    }
});

// Ultra-simple test endpoint (no Laravel features)
Route::get('/simple', function () {
    return response()->json([
        'message' => 'Simple endpoint working',
        'php_version' => PHP_VERSION,
        'timestamp' => date('Y-m-d H:i:s')
    ]);
});

// Debug route to check environment and configuration
Route::get('/debug', function () {
    $debug = [
        'app_name' => config('app.name'),
        'app_env' => config('app.env'),
        'app_debug' => config('app.debug'),
        'app_key_set' => !empty(config('app.key')),
        'database_connection' => config('database.default'),
        'db_host' => config('database.connections.pgsql.host'),
        'db_database' => config('database.connections.pgsql.database'),
        'db_username' => config('database.connections.pgsql.username'),
        'db_password_set' => !empty(config('database.connections.pgsql.password')),
        'cache_driver' => config('cache.default'),
        'session_driver' => config('session.driver'),
        'php_version' => PHP_VERSION,
        'laravel_version' => app()->version(),
        'timestamp' => now()->toISOString()
    ];
    
    return response()->json($debug);
});

// PDF Preview Route - serves invoice HTML for Puppeteer capture (no CSRF protection)
Route::get('/pdf-preview/{template}', function ($template) {
    // Simple test version first
    return '<!DOCTYPE html>
<html>
<head>
    <title>Test PDF Preview</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
    <div class="p-8">
        <h1 class="text-2xl font-bold">Test PDF Preview</h1>
        <p>Template: ' . htmlspecialchars($template) . '</p>
        <p>Invoice Data: ' . json_encode(request()->get('invoice_data', [])) . '</p>
    </div>
</body>
</html>';
});

// Company profile mock route (no database dependency)
Route::get('/company/profile', function () {
    return response()->json([
        'data' => [
            'id' => 1,
            'name' => 'Your Company',
            'email' => 'contact@yourcompany.com',
            'phone' => '+1-555-0123',
            'website' => 'https://yourcompany.com',
            'addressLine1' => '123 Business St',
            'addressLine2' => 'Suite 100',
            'city' => 'New York',
            'state' => 'NY',
            'postalCode' => '10001',
            'country' => 'United States',
            'currency' => 'USD',
            'paymentTerms' => 30,
            'timezone' => 'America/New_York',
            'language' => 'en',
        ]
    ]);
});

// Customer routes
Route::get('/customers', [CustomerController::class, 'index']);
Route::post('/customers', [CustomerController::class, 'store']);
Route::post('/customers/simple/', [CustomerController::class, 'storeSimple']);

// Debug route to test if API is reachable
Route::post('/test', function () {
    return response()->json(['message' => 'API is working', 'timestamp' => now()]);
});
Route::options('/customers', function () {
    return response()->json(['message' => 'OK'], 200);
});
Route::get('/customers/{customer}', [CustomerController::class, 'show']);
Route::put('/customers/{customer}', [CustomerController::class, 'update']);
Route::delete('/customers/{customer}', [CustomerController::class, 'destroy']);

// PDF Generation only - no invoice storage (with rate limiting)
Route::middleware(['throttle:10,1'])->get('/invoices/{invoice}/pdf', [InvoiceController::class, 'generatePDF']);

// Usage analytics (public ingest, heavily throttled)
Route::middleware(['throttle:120,1'])->post('/analytics/ingest', [AnalyticsIngestController::class, 'ingest']);

// Admin analytics (secret header; not linked from the public app)
Route::middleware(['admin.dashboard'])->group(function () {
    Route::get('/admin/analytics/summary', [AdminAnalyticsController::class, 'summary']);
});

// PDF Generation Routes with rate limiting (10 per minute per IP)
Route::middleware(['throttle:10,1'])->group(function () {
    Route::post('/pdf/invoice', [PdfController::class, 'generateInvoicePdf']);
    Route::post('/pdf/draft', [PdfController::class, 'generateDraftPdf']);
    Route::post('/pdf/test', [PdfController::class, 'testPdfGeneration']);
});

// PDF utility routes (no rate limiting needed)
Route::get('/pdf/download', [PdfController::class, 'downloadPdf']);
Route::get('/pdf/preview', [PdfController::class, 'getPdfPreview']);
Route::get('/pdf/health', [PdfController::class, 'getHealthStatus']);
Route::post('/pdf/cleanup', [PdfController::class, 'cleanupBrowserInstances']);

// Template Management Routes (with lighter rate limiting)
Route::middleware(['throttle:30,1'])->group(function () {
    Route::get('/pdf/templates', [PdfController::class, 'getTemplates']);
    Route::get('/pdf/template/config', [PdfController::class, 'getTemplateConfig']);
});