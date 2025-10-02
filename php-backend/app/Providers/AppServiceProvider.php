<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use App\Services\PaymentValidationService;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Schema::defaultStringLength(191);
        
        // Register custom validation rules
        Validator::extend('iban', function ($attribute, $value, $parameters, $validator) {
            return PaymentValidationService::validateIBAN($value);
        }, 'The :attribute format is invalid.');
        
        Validator::extend('bic', function ($attribute, $value, $parameters, $validator) {
            return PaymentValidationService::validateBIC($value);
        }, 'The :attribute format is invalid.');
        
        Validator::extend('sort_code', function ($attribute, $value, $parameters, $validator) {
            return PaymentValidationService::validateSortCode($value);
        }, 'The :attribute format is invalid.');
    }
}