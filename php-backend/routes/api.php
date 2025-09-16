<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PdfController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

// Health check
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0'
    ]);
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    
    // Auth routes
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::put('/auth/password', [AuthController::class, 'updatePassword']);
    
    // User routes
    Route::apiResource('users', UserController::class);
    
    // Customer routes
    Route::apiResource('customers', CustomerController::class);
    Route::get('/customers/{customer}/invoices', [CustomerController::class, 'invoices']);
    Route::get('/customers/{customer}/payments', [CustomerController::class, 'payments']);
    
    // Invoice routes
    Route::apiResource('invoices', InvoiceController::class);
    Route::post('/invoices/{invoice}/send', [InvoiceController::class, 'send']);
    Route::post('/invoices/{invoice}/duplicate', [InvoiceController::class, 'duplicate']);
    Route::get('/invoices/{invoice}/pdf', [InvoiceController::class, 'pdf']);
    Route::get('/invoices/{invoice}/preview', [InvoiceController::class, 'preview']);
    Route::put('/invoices/{invoice}/status', [InvoiceController::class, 'updateStatus']);
    Route::get('/invoices/overdue', [InvoiceController::class, 'overdue']);
    Route::get('/invoices/due-soon', [InvoiceController::class, 'dueSoon']);
    Route::get('/invoices/statistics', [InvoiceController::class, 'statistics']);
    
    // Line item routes
    Route::apiResource('invoices.line-items', LineItemController::class)->shallow();
    
    // Template routes
    Route::apiResource('templates', TemplateController::class);
    Route::get('/templates/custom', [TemplateController::class, 'custom']);
    Route::post('/templates/{template}/customize', [TemplateController::class, 'customize']);
    Route::post('/templates/{template}/preview', [TemplateController::class, 'preview']);
    Route::put('/templates/{template}/default', [TemplateController::class, 'setDefault']);
    Route::post('/templates/{template}/copy', [TemplateController::class, 'copy']);
    
    // Company profile routes
    Route::apiResource('company', CompanyController::class)->only(['index', 'store', 'update']);
    Route::post('/company/logo', [CompanyController::class, 'uploadLogo']);
    Route::delete('/company/logo', [CompanyController::class, 'deleteLogo']);
    
    // Payment routes
    Route::apiResource('payments', PaymentController::class);
    Route::post('/payments/{payment}/refund', [PaymentController::class, 'refund']);
    Route::get('/payments/statistics', [PaymentController::class, 'statistics']);
    
    // PDF routes
    Route::post('/pdf/generate', [PdfController::class, 'generate']);
    Route::post('/pdf/preview', [PdfController::class, 'preview']);
    Route::get('/pdf/templates', [PdfController::class, 'templates']);
    
    // Dashboard routes
    Route::get('/dashboard/overview', function (Request $request) {
        $user = $request->user();
        
        $stats = [
            'total_invoices' => $user->invoices()->count(),
            'total_customers' => $user->customers()->count(),
            'total_revenue' => $user->invoices()->sum('total_amount'),
            'pending_invoices' => $user->invoices()->where('status', '!=', 'paid')->count(),
            'overdue_invoices' => $user->invoices()->overdue()->count(),
            'due_soon_invoices' => $user->invoices()->dueSoon()->count(),
        ];
        
        return response()->json($stats);
    });
    
    Route::get('/dashboard/recent-activity', function (Request $request) {
        $user = $request->user();
        
        $recentInvoices = $user->invoices()
            ->with(['customer'])
            ->latest()
            ->limit(10)
            ->get();
            
        $recentCustomers = $user->customers()
            ->latest()
            ->limit(5)
            ->get();
            
        return response()->json([
            'recent_invoices' => $recentInvoices,
            'recent_customers' => $recentCustomers,
        ]);
    });
});
