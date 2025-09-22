<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', function () {
    return view('welcome');
});

// PDF Preview Route - serves invoice HTML for Puppeteer capture
Route::get('/pdf-preview/{template}', function ($template) {
    return view('pdf-preview', [
        'template' => $template,
        'invoiceData' => request()->get('invoice_data', []),
        'companyData' => request()->get('company_data', []),
        'customization' => request()->get('customization', [])
    ]);
});