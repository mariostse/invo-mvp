<?php

namespace App\Services;

use Illuminate\Support\Facades\Validator;

class PaymentValidationService
{
    /**
     * Validate payment details
     */
    public function validatePaymentDetails(array $paymentDetails): array
    {
        $rules = [];
        $messages = [];
        
        // Add validation rules for each field that exists
        if (isset($paymentDetails['iban'])) {
            $rules['iban'] = 'nullable|string|iban';
            $messages['iban.iban'] = 'The IBAN format is invalid.';
        }
        
        if (isset($paymentDetails['bic'])) {
            $rules['bic'] = 'nullable|string|bic';
            $messages['bic.bic'] = 'The BIC format is invalid.';
        }
        
        if (isset($paymentDetails['sort_code'])) {
            $rules['sort_code'] = 'nullable|string|sort_code';
            $messages['sort_code.sort_code'] = 'The Sort Code format is invalid.';
        }
        
        if (isset($paymentDetails['account_number'])) {
            $rules['account_number'] = 'nullable|string|min:1|max:20';
            $messages['account_number.min'] = 'The account number must be at least 1 character.';
            $messages['account_number.max'] = 'The account number must not exceed 20 characters.';
        }
        if (isset($paymentDetails['payment_link'])) {
            $rules['payment_link'] = 'nullable|url';
            $messages['payment_link.url'] = 'The payment link must be a valid URL.';
        }
        
        // Only validate if we have rules
        if (empty($rules)) {
            return ['valid' => true, 'errors' => []];
        }
        
        $validator = Validator::make($paymentDetails, $rules, $messages);
        
        if ($validator->fails()) {
            return [
                'valid' => false,
                'errors' => $validator->errors()->all()
            ];
        }
        
        return ['valid' => true, 'errors' => []];
    }
    
    /**
     * Validate IBAN format
     */
    public static function validateIBAN(string $iban): bool
    {
        // Remove spaces and convert to uppercase
        $iban = str_replace(' ', '', strtoupper($iban));
        
        // Check length (15-34 characters)
        if (strlen($iban) < 15 || strlen($iban) > 34) {
            return false;
        }
        
        // Check format: 2-letter country code + 2 digits + alphanumeric characters
        if (!preg_match('/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/', $iban)) {
            return false;
        }
        
        // Basic country code check
        $countryCode = substr($iban, 0, 2);
        $validCountryCodes = [
            'AD', 'AE', 'AL', 'AT', 'AZ', 'BA', 'BE', 'BG', 'BH', 'BR', 'BY', 'CH', 'CR', 'CY', 'CZ', 
            'DE', 'DK', 'DO', 'EE', 'EG', 'ES', 'FI', 'FO', 'FR', 'GB', 'GE', 'GI', 'GL', 'GR', 'GT', 
            'HR', 'HU', 'IE', 'IL', 'IS', 'IT', 'JO', 'KW', 'KZ', 'LB', 'LC', 'LI', 'LT', 'LU', 'LV', 
            'MC', 'MD', 'ME', 'MK', 'MR', 'MT', 'MU', 'NL', 'NO', 'PK', 'PL', 'PS', 'PT', 'QA', 'RO', 
            'RS', 'SA', 'SE', 'SI', 'SK', 'SM', 'TN', 'TR', 'UA', 'VA', 'VG', 'XK', 'ZA'
        ];
        
        return in_array($countryCode, $validCountryCodes);
    }
    
    /**
     * Validate BIC format
     */
    public static function validateBIC(string $bic): bool
    {
        // Remove spaces and convert to uppercase
        $bic = str_replace(' ', '', strtoupper($bic));
        
        // BIC format: 8 or 11 characters
        if (strlen($bic) !== 8 && strlen($bic) !== 11) {
            return false;
        }
        
        // Check format: 4 letters + 2 letters + 2 alphanumeric + 3 optional alphanumeric
        $pattern = strlen($bic) === 8 
            ? '/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}$/'
            : '/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{5}$/';
            
        if (!preg_match($pattern, $bic)) {
            return false;
        }
        
        // Basic country code check
        $countryCode = substr($bic, 4, 2);
        $validCountryCodes = [
            'AE', 'AT', 'AU', 'BD', 'BE', 'BG', 'BH', 'BR', 'CH', 'CN', 'CU', 'CY', 'CZ', 'DE', 'DK', 
            'DO', 'EE', 'EG', 'ES', 'FI', 'FR', 'GB', 'GE', 'GI', 'GL', 'GR', 'GT', 'HK', 'HR', 'HU', 
            'ID', 'IE', 'IL', 'IN', 'IS', 'IT', 'JO', 'JP', 'KE', 'KG', 'KW', 'KZ', 'LB', 'LI', 'LK', 
            'LT', 'LU', 'LV', 'MC', 'MD', 'ME', 'MK', 'MO', 'MT', 'MU', 'MX', 'MY', 'NL', 'NO', 'NZ', 
            'OM', 'PA', 'PK', 'PL', 'PS', 'PT', 'QA', 'RO', 'RS', 'RU', 'SA', 'SE', 'SG', 'SI', 'SK', 
            'SM', 'TN', 'TR', 'UA', 'US', 'UZ', 'VA', 'VG', 'XK', 'ZA'
        ];
        
        return in_array($countryCode, $validCountryCodes);
    }
    
    /**
     * Validate Sort Code format
     */
    public static function validateSortCode(string $sortCode): bool
    {
        // Remove dashes and spaces
        $cleanSortCode = preg_replace('/[-\s]/', '', $sortCode);
        
        // UK Sort Code: 6 digits
        if (!preg_match('/^[0-9]{6}$/', $cleanSortCode)) {
            return false;
        }
        
        // Optional: check dash formatting
        if (strpos($sortCode, '-') !== false) {
            return preg_match('/^[0-9]{2}-[0-9]{2}-[0-9]{2}$/', $sortCode);
        }
        
        return true;
    }
    
    /**
     * Format IBAN with spaces every 4 characters
     */
    public static function formatIBAN(string $iban): string
    {
        $cleaned = str_replace(' ', '', strtoupper($iban));
        return implode(' ', str_split($cleaned, 4));
    }
    
    /**
     * Format Sort Code with dashes
     */
    public static function formatSortCode(string $sortCode): string
    {
        $cleaned = preg_replace('/[-\s]/', '', $sortCode);
        if (strlen($cleaned) <= 2) return $cleaned;
        if (strlen($cleaned) <= 4) return substr($cleaned, 0, 2) . '-' . substr($cleaned, 2);
        return substr($cleaned, 0, 2) . '-' . substr($cleaned, 2, 2) . '-' . substr($cleaned, 4, 2);
    }
}
