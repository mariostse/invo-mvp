<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\PdfController;

Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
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

Route::get('/auth/validate', function (Request $request) {
    // For now, return a simple validation response
    // In a real app, you'd validate the JWT token here
    return response()->json([
        'user' => [
            'id' => 1,
            'firstName' => 'John',
            'lastName' => 'Doe',
            'email' => 'john@example.com'
        ],
        'valid' => true
    ]);
});

// Public routes
Route::post('/auth/login', function (Request $request) {
    $credentials = $request->only('email', 'password');
    
    // For now, return a simple mock login response
    // In a real app, you'd validate credentials and return a JWT token
    return response()->json([
        'user' => [
            'id' => 1,
            'firstName' => 'John',
            'lastName' => 'Doe',
            'email' => $credentials['email'] ?? 'john@example.com'
        ],
        'token' => 'mock-jwt-token-' . time(),
        'token_type' => 'bearer',
        'expires_in' => 3600
    ]);
});

Route::post('/auth/register', function (Request $request) {
    $validated = $request->validate([
        'firstName' => 'required|string|max:255',
        'lastName' => 'required|string|max:255',
        'email' => 'required|email|unique:users',
        'password' => 'required|string|min:8|confirmed',
    ]);
    
    $user = \App\Models\User::create([
        'first_name' => $validated['firstName'],
        'last_name' => $validated['lastName'],
        'email' => $validated['email'],
        'password' => bcrypt($validated['password']),
    ]);
    
    $token = auth()->login($user);
    
    return response()->json([
        'access_token' => $token,
        'token_type' => 'bearer',
        'expires_in' => auth()->factory()->getTTL() * 60
    ]);
});

// Protected routes (temporarily without auth for testing)
Route::get('/users/profile', function () {
    return response()->json([
        'data' => [
            'id' => 1,
            'firstName' => 'John',
            'lastName' => 'Doe',
            'email' => 'john@example.com',
            'phone' => '+1-555-0123',
            'company' => 'Acme Corp',
            'position' => 'Developer',
            'timezone' => 'America/New_York',
            'language' => 'en',
            'created_at' => now()->toISOString(),
            'updated_at' => now()->toISOString(),
        ]
    ]);
});

Route::put('/users/profile', function (Request $request) {
    return response()->json([
        'data' => [
            'id' => 1,
            'firstName' => $request->input('firstName', 'John'),
            'lastName' => $request->input('lastName', 'Doe'),
            'email' => $request->input('email', 'john@example.com'),
            'phone' => $request->input('phone', '+1-555-0123'),
            'company' => $request->input('company', 'Acme Corp'),
            'position' => $request->input('position', 'Developer'),
            'timezone' => $request->input('timezone', 'America/New_York'),
            'language' => $request->input('language', 'en'),
            'created_at' => now()->toISOString(),
            'updated_at' => now()->toISOString(),
        ],
        'message' => 'Profile updated successfully'
    ]);
});

Route::put('/users/change-password', function (Request $request) {
    return response()->json([
        'message' => 'Password changed successfully'
    ]);
});

// Company routes
Route::get('/company/profile', [CompanyController::class, 'profile']);
Route::put('/company/profile', [CompanyController::class, 'updateProfile']);
Route::post('/company/logo', [CompanyController::class, 'uploadLogo']);
Route::delete('/company/logo', [CompanyController::class, 'deleteLogo']);

// Customer routes
Route::get('/customers', [CustomerController::class, 'index']);
Route::post('/customers', [CustomerController::class, 'store']);
Route::get('/customers/{customer}', [CustomerController::class, 'show']);
Route::put('/customers/{customer}', [CustomerController::class, 'update']);
Route::delete('/customers/{customer}', [CustomerController::class, 'destroy']);

// Invoice routes
Route::get('/invoices', [InvoiceController::class, 'index']);
Route::post('/invoices', [InvoiceController::class, 'store']);
Route::get('/invoices/{invoice}', [InvoiceController::class, 'show']);
Route::put('/invoices/{invoice}', [InvoiceController::class, 'update']);
Route::delete('/invoices/{invoice}', [InvoiceController::class, 'destroy']);
Route::get('/invoices/{invoice}/items', [InvoiceController::class, 'items']);
Route::post('/invoices/{invoice}/items', [InvoiceController::class, 'storeItem']);
Route::put('/invoices/{invoice}/items/{itemId}', [InvoiceController::class, 'updateItem']);
Route::delete('/invoices/{invoice}/items/{itemId}', [InvoiceController::class, 'destroyItem']);
Route::get('/invoices/{invoice}/pdf', [InvoiceController::class, 'generatePDF']);

// PDF Generation Routes
Route::post('/pdf/invoice', [PdfController::class, 'generateInvoicePdf']);
Route::post('/pdf/draft', [PdfController::class, 'generateDraftPdf']);
Route::get('/pdf/download', [PdfController::class, 'downloadPdf']);
Route::get('/pdf/preview', [PdfController::class, 'getPdfPreview']);
Route::get('/pdf/health', [PdfController::class, 'getHealthStatus']);
Route::post('/pdf/cleanup', [PdfController::class, 'cleanupBrowserInstances']);
Route::post('/pdf/test', [PdfController::class, 'testPdfGeneration']);

// Template Management Routes
Route::get('/pdf/templates', [PdfController::class, 'getTemplates']);
Route::get('/pdf/template/config', [PdfController::class, 'getTemplateConfig']);