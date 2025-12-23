<?php

namespace App\Services;

use Symfony\Component\Process\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Exception;
use RuntimeException;
use App\Services\PaymentValidationService;

class PlaywrightPdfService
{
    protected $storageDisk;
    protected $executablePath;
    protected $timeout;
    protected $tempFiles = [];
    protected static $browserEndpoint = null; // WebSocket endpoint for browser reuse
    protected static $browserPidFile = '/tmp/playwright_browser.pid';

    public function __construct()
    {
        $this->storageDisk = Storage::disk('public');
        $this->executablePath = $this->detectChromeExecutable();
        $this->timeout = env('PDF_GENERATION_TIMEOUT', 15000); // Aggressive: 15 seconds
        
        // Validate Chrome executable
        $this->validateChromeExecutable();
        
        // Initialize browser pooling
        $this->initializeBrowserPool();
    }
    
    /**
     * Initialize browser pool - check if browser is already running
     */
    private function initializeBrowserPool(): void
    {
        // Check if we have a running browser
        if (file_exists(self::$browserPidFile)) {
            $wsEndpoint = file_get_contents(self::$browserPidFile);
            if ($wsEndpoint && $this->isBrowserAlive($wsEndpoint)) {
                self::$browserEndpoint = $wsEndpoint;
                Log::info('Reusing existing browser instance', ['endpoint' => $wsEndpoint]);
            } else {
                // Clean up stale file
                @unlink(self::$browserPidFile);
                self::$browserEndpoint = null;
            }
        }
    }
    
    /**
     * Check if browser is still alive
     */
    private function isBrowserAlive($wsEndpoint): bool
    {
        // Quick check - if file is older than 5 minutes, consider it stale
        if (!file_exists(self::$browserPidFile)) {
            return false;
        }
        
        $fileAge = time() - filemtime(self::$browserPidFile);
        if ($fileAge > 300) { // 5 minutes
            return false;
        }
        
        return true;
    }
    
    /**
     * Get browser PID file path
     */
    private function getBrowserPidFile(): string
    {
        return self::$browserPidFile;
    }

    /**
     * Generate PDF invoice using Playwright
     *
     * @param array $invoiceData
     * @param array $companyData
     * @param array $customization
     * @param string $templateName
     * @return string Path to generated PDF file
     * @throws Exception
     */
    public function generateInvoicePdf(array $invoiceData, array $companyData, array $customization = [], string $templateName = 'modern'): string
    {
        $startTime = microtime(true);
        
        try {
            Log::info('Starting Playwright PDF generation', [
                'invoice_number' => $invoiceData['invoice_number'] ?? 'unknown',
                'company' => $companyData['name'] ?? 'unknown',
                'template' => $templateName
            ]);

            // Validate input data
            $this->validateInputData($invoiceData, $companyData, $customization);
            
            // Generate HTML content
            $html = $this->generateHtmlFromLivePreview($invoiceData, $companyData, $customization, $templateName);
            
            // Generate PDF using Playwright
            $pdfPath = $this->generatePdfWithPlaywright($html, $customization);
            
            $duration = microtime(true) - $startTime;
            Log::info('Playwright PDF generation completed successfully', [
                'pdf_path' => $pdfPath,
                'duration' => round($duration, 2) . 's'
            ]);
            
            return $pdfPath;
            
        } catch (Exception $e) {
            $duration = microtime(true) - $startTime;
            Log::error('Playwright PDF generation failed', [
                'error' => $e->getMessage(),
                'duration' => round($duration, 2) . 's',
                'trace' => $e->getTraceAsString()
            ]);
            
            // Clean up temporary files
            $this->cleanupTempFiles();
            
            throw new Exception('Failed to generate PDF: ' . $e->getMessage());
        }
    }

    /**
     * Detect Chrome executable path for different environments
     */
    private function detectChromeExecutable(): string
    {
        // PRIORITY 1: Check for Playwright-specific Chrome installation (dynamic version detection)
        $playwrightPaths = glob('/root/.cache/ms-playwright/chromium-*/chrome-linux/chrome');
        if (!empty($playwrightPaths)) {
            sort($playwrightPaths); // Get latest version
            $path = end($playwrightPaths);
            Log::info('Chromium found via Playwright', ['path' => $path]);
            return $path;
        }

        // PRIORITY 2: Check common system paths
        $possiblePaths = [
            '/usr/bin/chromium-browser',
            '/usr/bin/chromium',
            '/usr/bin/google-chrome',
            '/usr/bin/google-chrome-stable',
            '/usr/local/bin/chromium',
            '/opt/google/chrome/chrome',
            // Windows paths (for development)
            'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        ];

        foreach ($possiblePaths as $path) {
            if (file_exists($path)) {
                Log::info('Chromium found in system path', ['path' => $path]);
                return $path;
            }
        }

        // FALLBACK: Return empty string to let Playwright use its default
        Log::warning('Chromium executable not found, letting Playwright use default');
        return '';
    }

    /**
     * Validate Chrome executable exists and is accessible
     */
    private function validateChromeExecutable(): void
    {
        if (!file_exists($this->executablePath)) {
            Log::warning('Playwright Chrome executable not found', [
                'path' => $this->executablePath,
                'message' => 'PDF generation may fail. Please ensure Playwright browsers are installed.'
            ]);
        } else {
            Log::info('Chrome executable found', [
                'path' => $this->executablePath
            ]);
        }
    }

    /**
     * Validate input data for PDF generation
     */
    private function validateInputData(array $invoiceData, array $companyData, array $customization): void
    {
        $errors = [];
        
        if (empty($invoiceData)) {
            $errors[] = 'Invoice data is required';
        }
        
        if (empty($companyData)) {
            $errors[] = 'Company data is required';
        }
        
        if (isset($customization['primary_color']) && !preg_match('/^#[0-9A-Fa-f]{6}$/', $customization['primary_color'])) {
            $errors[] = 'Primary color must be a valid hex color';
        }
        
        if (isset($customization['header_background_color']) && !preg_match('/^#[0-9A-Fa-f]{6}$/', $customization['header_background_color'])) {
            $errors[] = 'Header background color must be a valid hex color';
        }
        
        // Validate payment details if present
        if (isset($invoiceData['payment_details'])) {
            $paymentValidationService = new PaymentValidationService();
            $paymentValidation = $paymentValidationService->validatePaymentDetails($invoiceData['payment_details']);
            
            if (!$paymentValidation['valid']) {
                $errors = array_merge($errors, $paymentValidation['errors']);
            }
        }
        
        if (!empty($errors)) {
            Log::error('Playwright PDF generation validation failed', ['errors' => $errors]);
            throw new Exception('Validation failed: ' . implode(', ', $errors));
        }
    }

    /**
     * Format notes with smart line breaks at 120 characters
     */
    private function formatNotesWithLineBreaks(string $notes): string
    {
        $maxCharsPerLine = 120;
        
        if (strlen($notes) <= $maxCharsPerLine) {
            return $notes;
        }
        
        $lines = [];
        $words = explode(' ', $notes);
        $currentLine = '';
        
        foreach ($words as $word) {
            $potentialLine = $currentLine . ($currentLine ? ' ' : '') . $word;
            
            if (strlen($potentialLine) <= $maxCharsPerLine) {
                $currentLine = $potentialLine;
            } else {
                if ($currentLine) {
                    $lines[] = $currentLine;
                }
                $currentLine = $word;
            }
        }
        
        if ($currentLine) {
            $lines[] = $currentLine;
        }
        
        return implode("\n", $lines);
    }

    /**
     * Generate HTML that easily matches the frontend live preview
     */
    private function generateHtmlFromLivePreview(array $invoiceData, array $companyData, array $customization, string $templateName): string
    {
        // Get text color based on background brightness (same logic as frontend)
        $getTextColorForBackground = function($backgroundColor, $isSecondary = false) {
            $hex = str_replace('#', '', $backgroundColor);
            $r = hexdec(substr($hex, 0, 2));
            $g = hexdec(substr($hex, 2, 2));
            $b = hexdec(substr($hex, 4, 2));
            $brightness = (($r * 299) + ($g * 587) + ($b * 114)) / 1000;
            return $brightness > 128 ? ($isSecondary ? '#374151' : '#111827') : '#ffffff';
        };

        // Get customization values
        $primaryColor = $customization['primary_color'] ?? '#edff00';
        $headerBgColor = $customization['header_background_color'] ?? '#edff00';
        $fontFamily = $customization['font_family'] ?? 'Inter, sans-serif';

        // Format addresses
        $companyAddress = $this->formatAddressTwoLine([
            $companyData['address'] ?? '',
            $companyData['city'] ?? '',
            $companyData['state'] ?? '',
            $companyData['zip_code'] ?? '',
            $companyData['country'] ?? ''
        ]);

        $customerAddress = $this->formatAddressTwoLine([
            $invoiceData['customer_address'] ?? '',
            $invoiceData['customer_city'] ?? '',
            $invoiceData['customer_state'] ?? '',
            $invoiceData['customer_zip_code'] ?? '',
            $invoiceData['customer_country'] ?? ''
        ]);

        // Calculate totals
        $subtotal = 0;
        foreach ($invoiceData['items'] as $item) {
            $subtotal += floatval($item['amount'] ?? 0);
        }
        $taxRate = floatval($invoiceData['tax_rate'] ?? 0);
        $taxAmount = $subtotal * ($taxRate / 100);
        $total = $subtotal + $taxAmount;

        // Format currency
        $currencySymbol = $this->getCurrencySymbol($companyData['currency'] ?? 'USD');
        $formatCurrency = function($amount) use ($currencySymbol) {
            return $currencySymbol . number_format($amount, 2);
        };

        // Generate template-specific HTML based on templateName
        switch ($templateName) {
            case 'modern':
                return $this->generateModernTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
            case 'classic':
                return $this->generateClassicTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
            case 'minimal':
                return $this->generateMinimalTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
            case 'professional':
                return $this->generateProfessionalTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
            case 'clean':
                return $this->generateCleanProfessionalTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
            default:
                return $this->generateModernTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
        }
    }

    /**
     * Generate Modern template HTML that matches frontend exactly
     */
    private function generateModernTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        $showLogo = $customization['show_logo'] ?? true;
        $logoUrl = $this->processLogoUrl($companyData['logo_url'] ?? null);
        
        Log::info('Playwright Modern template logo processing', [
            'original_logo_url' => $companyData['logo_url'] ?? null,
            'processed_logo_url' => $logoUrl,
            'show_logo' => $showLogo,
            'company_data' => $companyData,
            'customization' => $customization
        ]);
        
        // Extract font name for Google Fonts import
        $fontName = explode(',', $fontFamily)[0];
        $fontName = trim(str_replace(['"', "'"], '', $fontName));
        $googleFontsUrl = '';
        
        // Only load Google Fonts for common custom fonts
        $customFonts = ['Inter', 'Playfair Display', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Merriweather'];
        if (in_array($fontName, $customFonts)) {
            $googleFontsUrl = '@import url(\'https://fonts.googleapis.com/css2?family=' . str_replace(' ', '+', $fontName) . ':wght@400;500;600;700&display=swap\');';
        }
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <style>
        ' . $googleFontsUrl . '
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: ' . $fontFamily . '; 
            background: #fff; 
            word-wrap: break-word;
            overflow-wrap: break-word;
        }
        /* Text wrapping for all elements */
        h1, h2, h3, h4, h5, h6, p, div, span, td, th, li, label {
            word-wrap: break-word;
            overflow-wrap: break-word;
            word-break: break-word;
            max-width: 100%;
        }
        .text-sm { font-size: 14px; }
        .text-lg { font-size: 18px; }
        .text-xl { font-size: 20px; }
        .text-2xl { font-size: 24px; }
        .font-bold { font-weight: 700; }
        .font-semibold { font-weight: 600; }
        .mb-1 { margin-bottom: 4px; }
        .mb-2 { margin-bottom: 8px; }
        .mb-4 { margin-bottom: 16px; }
        .mb-6 { margin-bottom: 24px; }
        .mt-2 { margin-top: 8px; }
        .mt-4 { margin-top: 16px; }
        .mt-6 { margin-top: 24px; }
        .p-4 { padding: 16px; }
        .p-6 { padding: 24px; }
        .text-right { text-align: right; }
        .border-l-4 { border-left: 4px solid; }
        .rounded-lg { border-radius: 8px; }
        .rounded-md { border-radius: 6px; }
        .flex { display: flex; }
        .flex-1 { flex: 1; }
        .justify-between { justify-content: space-between; }
        .justify-end { justify-content: flex-end; }
        .items-center { align-items: center; }
        .items-start { align-items: flex-start; }
        .w-full { width: 100%; }
        .w-80 { width: 320px; }
        .w-auto { width: auto; }
        .h-12 { height: 48px; }
        .h-16 { height: 64px; }
        /* Logo constraints - prevent giant logos */
        .company-logo { 
            max-width: 180px !important; 
            max-height: 80px !important; 
            width: auto !important; 
            height: auto !important; 
            object-fit: contain !important;
            display: block;
        }
        .space-x-4 > * + * { margin-left: 16px; }
        .space-y-2 > * + * { margin-top: 8px; }
        .py-1 { padding-top: 4px; padding-bottom: 4px; }
        .py-2 { padding-top: 8px; padding-bottom: 8px; }
        .py-3 { padding-top: 12px; padding-bottom: 12px; }
        .border-t-2 { border-top: 2px solid; }
        .border-gray-200 { border-color: #e5e7eb; }
        .text-gray-600 { color: #4b5563; }
        .text-gray-900 { color: #111827; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f9fafb; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
        td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
        .total-amount-box { background: #f3f4f6; border-left: 4px solid ' . $primaryColor . '; padding: 12px 20px; border-radius: 4px; display: inline-block; }
        .main-container { padding: 8px 16px 24px; }
        @media print { body { -webkit-print-color-adjust: exact; } }
    </style>
</head>
<body class="bg-white" style="font-family: ' . $fontFamily . ';">
    <div class="main-container">
        <!-- Modern Header - Side by side layout -->
        <div class="p-6 border-l-4 rounded-lg" style="background-color: ' . $headerBgColor . '; border-left-color: ' . $primaryColor . ';">
            <div class="flex justify-between items-start">
                <!-- Left: Company Info -->
                <div class="' . ($showLogo === false ? 'text-left' : 'flex-1') . '">
                    ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" class="company-logo mb-4">' : '') . '
                    <h1 class="text-xl font-bold mb-2" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                        ' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '
                    </h1>
                    ' . ($companyAddress ? '<div class="text-sm mb-2" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">' . $companyAddress . '</div>' : '') . '
                    ' . ($companyData['email'] ? '<div class="text-sm mb-1" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                        <svg style="width: 12px; height: 12px; display: inline-block; margin-right: 4px; vertical-align: middle;" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path>
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path>
                        </svg>' . htmlspecialchars($companyData['email']) . '
                    </div>' : '') . '
                    ' . ($companyData['phone'] ? '<div class="text-sm mb-1" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                        <svg style="width: 12px; height: 12px; display: inline-block; margin-right: 4px; vertical-align: middle;" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path>
                        </svg>' . htmlspecialchars($companyData['phone']) . '
                    </div>' : '') . '
                    ' . (($customization['show_website'] ?? true) && $companyData['website'] ? '<div class="text-sm mb-1" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                        <svg style="width: 12px; height: 12px; display: inline-block; margin-right: 4px; vertical-align: middle;" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.56-.5-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm3.971 5c-.089-1.546-.383-2.97-.837-4.118A6.004 6.004 0 0115.917 9h-1.946zm-2.003 2H8.032c.093 1.414.377 2.649.766 3.556.24.56.5.948.737 1.182.233.23.389.262.465.262.076 0 .232-.032.465-.262.238-.234.498-.623.737-1.182.389-.907.673-2.142.766-3.556zm1.166 4.118c.454-1.147.748-2.572.837-4.118h1.946a6.004 6.004 0 01-2.783 4.118zm-6.268 0C6.412 13.97 6.118 12.546 6.03 11H4.083a6.004 6.004 0 002.783 4.118z"></path>
                        </svg>' . htmlspecialchars($companyData['website']) . '
                    </div>' : '') . '
                    ' . (($customization['show_tax_number'] ?? true) && $companyData['tax_id'] ? '<div class="text-sm mb-1" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">Tax ID: ' . htmlspecialchars($companyData['tax_id']) . '</div>' : '') . '
                </div>
                
                <!-- Right: Invoice Info -->
                <div class="text-right">
                    <div class="text-2xl font-bold mb-2" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                        INVOICE
                    </div>
                    <div class="text-lg" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                        ' . htmlspecialchars($invoiceData['invoice_number'] ?? 'Draft') . '
                    </div>
                </div>
            </div>
        </div>

        <!-- Modern Content -->
        <div class="p-6">
            <!-- Invoice Details -->
            <div class="flex justify-between mb-4">
                <!-- Bill To -->
                <div class="flex-1">
                    <h3 class="text-lg font-semibold mb-2" style="color: #111827; font-family: ' . $fontFamily . ';">Bill To:</h3>
                    <div class="text-sm" style="color: #374151; font-family: ' . $fontFamily . ';">
                        <div class="font-medium">' . htmlspecialchars($invoiceData['customer_name'] ?? '') . '</div>
                        ' . ($customerAddress ? '<div class="mt-1">' . $customerAddress . '</div>' : '') . '
                        ' . ($invoiceData['customer_email'] ? '<div class="mt-1">' . htmlspecialchars($invoiceData['customer_email']) . '</div>' : '') . '
                        ' . ($invoiceData['customer_phone'] ? '<div class="mt-1">' . htmlspecialchars($invoiceData['customer_phone']) . '</div>' : '') . '
                    </div>
                </div>
                
                <!-- Invoice Meta -->
                <div class="text-right">
                    <div class="text-sm mb-1" style="color: #6B7280; font-family: ' . $fontFamily . ';">Issue Date:</div>
                    <div class="text-sm font-medium mb-4" style="color: #111827; font-family: ' . $fontFamily . ';">' . date('F j, Y', strtotime($invoiceData['issue_date'] ?? 'now')) . '</div>
                    <div class="text-sm mb-1" style="color: #6B7280; font-family: ' . $fontFamily . ';">Due Date:</div>
                    <div class="text-sm font-medium" style="color: #111827; font-family: ' . $fontFamily . ';">' . date('F j, Y', strtotime($invoiceData['due_date'] ?? '+30 days')) . '</div>
                </div>
            </div>

            <!-- Items Table -->
            <div class="mb-4">
                <table class="w-full" style="table-layout: fixed;">
                    <thead>
                        <tr class="border-b-2 border-gray-200">
                            <th class="text-left py-3 px-2 font-semibold text-gray-900" style="font-family: ' . $fontFamily . '; width: 60%;">Description</th>
                            <th class="text-right py-3 px-2 font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">Qty</th>
                            <th class="text-right py-3 px-2 font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">Rate</th>
                            <th class="text-right py-3 px-2 font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ' . implode('', array_map(function($item) use ($fontFamily, $formatCurrency) {
                            return '<tr class="border-b border-gray-100">
                                <td class="py-2 px-2" style="font-family: ' . $fontFamily . ';">
                                    <div class="font-medium text-gray-900">' . htmlspecialchars($item['description'] ?? '') . '</div>
                                    ' . (!empty($item['notes']) ? '<div class="text-sm text-gray-500 mt-1" style="white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word; max-width: 100%;">' . htmlspecialchars($this->formatNotesWithLineBreaks($item['notes'])) . '</div>' : '') . '
                                </td>
                                <td class="py-2 px-2 text-right text-gray-700 text-base" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['quantity'] ?? 1) . '</td>
                                <td class="py-2 px-2 text-right text-gray-700 text-base" style="font-family: ' . $fontFamily . ';">' . $formatCurrency($item['rate'] ?? 0) . '</td>
                                <td class="py-2 px-2 text-right font-semibold text-gray-900 text-base" style="font-family: ' . $fontFamily . ';">
                                    ' . $formatCurrency($item['amount'] ?? 0) . '
                                    ' . (($item['tax_rate'] ?? 0) > 0 ? '<div style="font-size: 10px; color: #666; margin-top: 2px;">Tax: ' . htmlspecialchars($item['tax_rate']) . '%</div>' : '') . '
                                </td>
                            </tr>';
                        }, $invoiceData['items'] ?? [])) . '
                    </tbody>
                </table>
            </div>

            <!-- Totals -->
            <div class="flex justify-end">
                <div class="w-80">
                    <div class="space-y-2">
                        <div class="flex justify-between py-2">
                            <span class="text-gray-600">Subtotal:</span>
                            <span class="font-semibold">' . $formatCurrency($subtotal) . '</span>
                        </div>
                        ' . ($taxRate > 0 ? '<div class="flex justify-between py-1">
                            <span class="text-gray-600 text-sm">Tax:</span>
                            <span class="font-semibold text-gray-900 text-sm">' . $formatCurrency($taxAmount) . '</span>
                        </div>' : '') . '
                        
                        <div class="flex justify-between items-center py-3 border-t-2 border-gray-200">
                            <span class="text-xl font-bold text-gray-900" style="font-family: ' . $fontFamily . ';">Total:</span>
                            <div class="total-amount-box">
                                <span class="text-2xl font-bold" style="color: #000; font-family: ' . $fontFamily . ';">
                                    ' . $formatCurrency($total) . '
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            ' . ($invoiceData['notes'] ? '<div class="mt-4">
                <h3 class="text-lg font-bold text-gray-900 mb-3" style="font-family: ' . $fontFamily . ';">Notes</h3>
                <div class="bg-gray-50 p-4 rounded-lg text-gray-700" style="font-family: ' . $fontFamily . ';">
                    ' . nl2br(htmlspecialchars($invoiceData['notes'])) . '
                </div>
            </div>' : '') . '

            <!-- Payment Details -->
            ' . (isset($invoiceData['payment_details']) && ($invoiceData['payment_details']['iban'] || $invoiceData['payment_details']['bic'] || $invoiceData['payment_details']['sort_code'] || $invoiceData['payment_details']['account_number'] || $invoiceData['payment_details']['payment_link']) ? '
            <div class="mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
                <div class="text-sm text-gray-600 mb-4 text-left" style="font-family: ' . $fontFamily . ';">
                    Transfer the amount to the account below. Please include invoice number on your reference.
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    ' . (isset($invoiceData['payment_details']['iban']) && $invoiceData['payment_details']['iban'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">IBAN</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['iban']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['bic']) && $invoiceData['payment_details']['bic'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">BIC</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['bic']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['sort_code']) && $invoiceData['payment_details']['sort_code'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">Sort Code</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['sort_code']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['account_number']) && $invoiceData['payment_details']['account_number'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">Account Number</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['account_number']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['payment_link']) && $invoiceData['payment_details']['payment_link'] ? '
                    <div class="md:col-span-2">
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">Payment Link</div>
                        <a href="' . htmlspecialchars($invoiceData['payment_details']['payment_link']) . '" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline font-semibold" style="font-family: ' . $fontFamily . ';">
                            ' . htmlspecialchars($invoiceData['payment_details']['payment_link']) . '
                        </a>
                    </div>' : '') . '
                </div>
            </div>' : '') . '
        </div>
    </div>
    </div>
</body>
</html>';
    }

    /**
     * Generate PDF using Playwright with superior accuracy
     */
    private function generatePdfWithPlaywright(string $html, array $customization): string
    {
        $tempHtmlFile = null;
        $tempPdfFile = null;
        $scriptFile = null;
        
        try {
            // Create temporary HTML file
            $tempHtmlFile = tempnam(sys_get_temp_dir(), 'playwright_html_') . '.html';
            $this->tempFiles[] = $tempHtmlFile;
            file_put_contents($tempHtmlFile, $html);
            
            // Create temporary PDF file
            $tempPdfFile = tempnam(sys_get_temp_dir(), 'playwright_pdf_') . '.pdf';
            $this->tempFiles[] = $tempPdfFile;
            
            // Browser pooling script with COMPREHENSIVE timing logs
            $browserEndpoint = self::$browserEndpoint ? "'" . self::$browserEndpoint . "'" : 'null';
            $playwrightScript = "
            const { chromium } = require('/var/www/html/node_modules/playwright');
            const fs = require('fs');
            
            (async () => {
                let browser = null;
                let shouldCloseBrowser = false;
                const scriptStart = Date.now();
                
                console.log('========================================');
                console.log('PDF GENERATION DEBUG - START');
                console.log('Timestamp:', new Date().toISOString());
                console.log('========================================');
                
                try {
                    // Try to reuse existing browser first
                    const existingEndpoint = {$browserEndpoint};
                    console.log('[0ms] Checking for existing browser endpoint:', existingEndpoint || 'none');
                    
                    if (existingEndpoint) {
                        try {
                            const connectStart = Date.now();
                            console.log('[' + (Date.now() - scriptStart) + 'ms] Attempting to connect to existing browser');
                            browser = await chromium.connect(existingEndpoint);
                            console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ Browser reused! (took ' + (Date.now() - connectStart) + 'ms)');
                        } catch (e) {
                            console.log('[' + (Date.now() - scriptStart) + 'ms] ✗ Browser reuse failed:', e.message);
                            browser = null;
                        }
                    }
                    
                    // Launch new browser if reuse failed
                    if (!browser) {
                        const launchStart = Date.now();
                        console.log('[' + (Date.now() - scriptStart) + 'ms] Launching new browser instance...');
                        shouldCloseBrowser = false; // Keep it alive for reuse
                        
                        const launchOptions = {
                            headless: true,
                            args: [
                                '--no-sandbox',
                                '--disable-setuid-sandbox',
                                '--disable-dev-shm-usage',
                                '--disable-gpu',
                                '--disable-software-rasterizer',
                                '--disable-extensions',
                                '--disable-background-networking',
                                '--disable-background-timer-throttling',
                                '--disable-backgrounding-occluded-windows',
                                '--disable-renderer-backgrounding',
                                '--disable-features=TranslateUI,BlinkGenPropertyTrees',
                                '--disable-ipc-flooding-protection',
                                '--disable-client-side-phishing-detection',
                                '--disable-default-apps',
                                '--disable-hang-monitor',
                                '--disable-popup-blocking',
                                '--disable-prompt-on-repost',
                                '--disable-sync',
                                '--disable-breakpad',
                                '--metrics-recording-only',
                                '--no-first-run',
                                '--safebrowsing-disable-auto-update',
                                '--password-store=basic',
                                '--use-mock-keychain',
                                '--mute-audio'
                            ]
                        };
                    
                        // Add executable path if it exists
                        if ('{$this->executablePath}' && '{$this->executablePath}' !== '') {
                            launchOptions.executablePath = '{$this->executablePath}';
                        }
                        
                        browser = await chromium.launch(launchOptions);
                        console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ Browser launched! (took ' + (Date.now() - launchStart) + 'ms)');
                        
                        // ONLY save endpoint when launching (not when connecting)
                        if (browser && typeof browser.wsEndpoint === 'function') {
                            const wsEndpoint = browser.wsEndpoint();
                            fs.writeFileSync('{$this->getBrowserPidFile()}', wsEndpoint);
                            console.log('[' + (Date.now() - scriptStart) + 'ms] Endpoint saved for reuse');
                        }
                    }
                    
                    const contextStart = Date.now();
                    console.log('[' + (Date.now() - scriptStart) + 'ms] Creating browser context...');
                    const context = await browser.newContext({
                        viewport: { width: 1200, height: 1600 },
                        deviceScaleFactor: 1.0
                    });
                    console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ Context created! (took ' + (Date.now() - contextStart) + 'ms)');
                    
                    const pageStart = Date.now();
                    console.log('[' + (Date.now() - scriptStart) + 'ms] Creating new page...');
                    const page = await context.newPage();
                    console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ Page created! (took ' + (Date.now() - pageStart) + 'ms)');
                    
                    // Load HTML content - ULTRA FAST MODE
                    const loadStart = Date.now();
                    console.log('[' + (Date.now() - scriptStart) + 'ms] Loading HTML content...');
                    const htmlContent = fs.readFileSync('{$tempHtmlFile}', 'utf8');
                    console.log('[' + (Date.now() - scriptStart) + 'ms] HTML file size:', htmlContent.length, 'bytes');
                    await page.setContent(htmlContent, { 
                        waitUntil: 'load',
                        timeout: {$this->timeout}
                    });
                    console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ HTML loaded! (took ' + (Date.now() - loadStart) + 'ms)');
                    
                    // Wait for fonts to load (Google Fonts needs time)
                    console.log('[' + (Date.now() - scriptStart) + 'ms] Waiting 200ms for fonts to load...');
                    await page.waitForTimeout(200);
                    console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ Fonts loaded');
                    
                    // Professional PDF generation with proper margins and scale
                    const pdfStart = Date.now();
                    console.log('[' + (Date.now() - scriptStart) + 'ms] Generating PDF...');
                    const pdf = await page.pdf({
                        format: 'A4',
                        printBackground: true,
                        margin: {
                            top: '10mm',
                            right: '10mm',
                            bottom: '10mm',
                            left: '10mm'
                        },
                        displayHeaderFooter: false,
                        preferCSSPageSize: false,
                        scale: 1.0,
                        timeout: 15000
                    });
                    
                    console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ PDF generated! (took ' + (Date.now() - pdfStart) + 'ms)');
                    console.log('[' + (Date.now() - scriptStart) + 'ms] PDF size:', pdf.length, 'bytes');
                    
                    // Save PDF
                    const saveStart = Date.now();
                    fs.writeFileSync('{$tempPdfFile}', pdf);
                    console.log('[' + (Date.now() - scriptStart) + 'ms] ✓ PDF saved to disk (took ' + (Date.now() - saveStart) + 'ms)');
                    
                    console.log('========================================');
                    console.log('✓ PDF GENERATION COMPLETE');
                    console.log('Total time:', (Date.now() - scriptStart) + 'ms');
                    console.log('========================================');
                    
                    // Exit successfully - browser will stay alive but process must exit
                    process.exit(0);
                    
                } catch (error) {
                    console.log('========================================');
                    console.error('✗ PDF GENERATION FAILED');
                    console.error('Time before failure:', (Date.now() - scriptStart) + 'ms');
                    console.error('Error:', error.message);
                    console.error('Stack:', error.stack);
                    console.log('========================================');
                    // Clean up endpoint file on error
                    try { fs.unlinkSync('{$this->getBrowserPidFile()}'); } catch(e) {}
                    process.exit(1);
                } finally {
                    // DON'T close browser - keep it alive for reuse!
                    // Browser process will continue running independently
                    if (browser && shouldCloseBrowser) {
                        await browser.close();
                        console.log('Browser closed');
                    } else {
                        console.log('Browser kept alive for reuse');
                    }
                }
            })();
            ";
            
            // Execute Playwright script
            $scriptFile = tempnam(sys_get_temp_dir(), 'playwright_script_') . '.js';
            $this->tempFiles[] = $scriptFile;
            file_put_contents($scriptFile, $playwrightScript);
            
            $processStartTime = microtime(true);
            
            // Log detailed info about what we're about to run
            Log::info('=== STARTING PLAYWRIGHT PROCESS ===', [
                'script_file' => $scriptFile,
                'script_exists' => file_exists($scriptFile),
                'script_size' => file_exists($scriptFile) ? filesize($scriptFile) : 0,
                'temp_html' => $tempHtmlFile,
                'html_exists' => file_exists($tempHtmlFile),
                'html_size' => file_exists($tempHtmlFile) ? filesize($tempHtmlFile) : 0,
                'node_path' => '/usr/bin/node',
                'timeout' => 25
            ]);
            
            $process = new Process(['node', $scriptFile]);
            $process->setTimeout(25); // ULTRA-AGGRESSIVE: 25 seconds max
            
            // Run and capture ALL output in real-time
            $processOutput = '';
            $processError = '';
            $process->run(function ($type, $buffer) use (&$processOutput, &$processError) {
                if ($type === Process::ERR) {
                    $processError .= $buffer;
                    error_log('[PLAYWRIGHT ERROR] ' . $buffer);
                } else {
                    $processOutput .= $buffer;
                    error_log('[PLAYWRIGHT OUTPUT] ' . $buffer);
                }
            });
            
            $processDuration = microtime(true) - $processStartTime;
            
            Log::info('=== PLAYWRIGHT PROCESS FINISHED ===', [
                'duration' => round($processDuration, 2) . 's',
                'success' => $process->isSuccessful(),
                'exit_code' => $process->getExitCode(),
                'timed_out' => !$process->isSuccessful() && $process->getExitCode() === null,
                'output_length' => strlen($processOutput),
                'error_length' => strlen($processError)
            ]);
            
            // Always log the full output for debugging
            if ($processOutput) {
                error_log('=== FULL PLAYWRIGHT OUTPUT ===');
                error_log($processOutput);
                error_log('=== END PLAYWRIGHT OUTPUT ===');
            }
            
            if ($processError) {
                error_log('=== FULL PLAYWRIGHT ERROR ===');
                error_log($processError);
                error_log('=== END PLAYWRIGHT ERROR ===');
            }
            
            if (!$process->isSuccessful()) {
                Log::error('=== PLAYWRIGHT PROCESS FAILED ===', [
                    'duration' => round($processDuration, 2) . 's',
                    'exit_code' => $process->getExitCode(),
                    'output' => $processOutput,
                    'error' => $processError
                ]);
                throw new Exception("Playwright execution failed (exit code: {$process->getExitCode()}): {$processError} {$processOutput}");
            }
            
            if (!file_exists($tempPdfFile) || filesize($tempPdfFile) === 0) {
                throw new Exception("PDF file not generated or is empty");
            }
            
            // Move PDF to storage
            $relativePath = 'invoices/invoice_' . uniqid() . '.pdf';
            $fullPath = $this->storageDisk->path($relativePath);
            
            // Ensure directory exists
            $directory = dirname($fullPath);
            if (!is_dir($directory)) {
                mkdir($directory, 0755, true);
            }
            
            copy($tempPdfFile, $fullPath);
            
            Log::info('Playwright PDF generated successfully', [
                'pdf_path' => $relativePath,
                'file_size' => filesize($fullPath)
            ]);
            
            return $relativePath;
            
        } catch (Exception $e) {
            Log::error('=== PLAYWRIGHT PDF GENERATION FAILED ===', [
                'error' => $e->getMessage(),
                'error_class' => get_class($e),
                'temp_html' => $tempHtmlFile,
                'temp_html_exists' => $tempHtmlFile && file_exists($tempHtmlFile),
                'temp_pdf' => $tempPdfFile,
                'temp_pdf_exists' => $tempPdfFile && file_exists($tempPdfFile),
                'trace' => $e->getTraceAsString()
            ]);
            
            // Also output to stderr so it appears in Koyeb logs
            error_log('=== PDF GENERATION ERROR ===');
            error_log('Error: ' . $e->getMessage());
            error_log('Class: ' . get_class($e));
            error_log('========================');
            
            throw $e;
        }
    }

    /**
     * Process logo URL to ensure it's accessible
     */
    private function processLogoUrl(?string $logoUrl): ?string
    {
        if (!$logoUrl) {
            return null;
        }
        
        // If it's already a full URL, return as-is
        if (filter_var($logoUrl, FILTER_VALIDATE_URL)) {
            return $logoUrl;
        }
        
        // If it's a relative path, make it absolute
        if (strpos($logoUrl, '/') === 0) {
            return url($logoUrl);
        }
        
        return $logoUrl;
    }

    /**
     * Format address array into a readable string with specific two-line formatting
     * Format: "Address, State" on first line, "City, Country, Postcode" on second line
     */
    private function formatAddressTwoLine(array $addressParts): string
    {
        $address = trim($addressParts[0] ?? '');
        $city = trim($addressParts[1] ?? '');
        $state = trim($addressParts[2] ?? '');
        $zipCode = trim($addressParts[3] ?? '');
        $country = trim($addressParts[4] ?? '');
        
        $lines = [];
        
        // First line: Address, State
        $firstLineParts = [];
        if (!empty($address)) {
            $firstLineParts[] = $address;
        }
        if (!empty($state)) {
            $firstLineParts[] = $state;
        }
        if (!empty($firstLineParts)) {
            $lines[] = implode(', ', $firstLineParts);
        }
        
        // Second line: City, Country, Postcode
        $secondLineParts = [];
        if (!empty($city)) {
            $secondLineParts[] = $city;
        }
        if (!empty($country)) {
            $secondLineParts[] = $country;
        }
        if (!empty($zipCode)) {
            $secondLineParts[] = $zipCode;
        }
        if (!empty($secondLineParts)) {
            $lines[] = implode(', ', $secondLineParts);
        }
        
        return implode('<br>', $lines);
    }

    /**
     * Format address array into a readable string
     */
    private function formatAddress(array $addressParts): string
    {
        $addressParts = array_filter($addressParts, function($part) {
            return !empty(trim($part));
        });
        
        return implode(', ', $addressParts);
    }

    /**
     * Get currency symbol
     */
    private function getCurrencySymbol(string $currency): string
    {
        $symbols = [
            'USD' => '$',
            'EUR' => '€',
            'GBP' => '£',
            'JPY' => '¥',
            'CAD' => 'C$',
            'AUD' => 'A$',
            'CHF' => 'CHF',
            'CNY' => '¥',
            'SEK' => 'kr',
            'NZD' => 'NZ$',
            'MXN' => '$',
            'SGD' => 'S$',
            'HKD' => 'HK$',
            'NOK' => 'kr',
            'TRY' => '₺',
            'RUB' => '₽',
            'INR' => '₹',
            'BRL' => 'R$',
            'ZAR' => 'R',
            'KRW' => '₩'
        ];
        
        return $symbols[strtoupper($currency)] ?? '$';
    }

    /**
     * Clean up temporary files
     */
    private function cleanupTempFiles(): void
    {
        foreach ($this->tempFiles as $file) {
            if (file_exists($file)) {
                unlink($file);
            }
        }
        $this->tempFiles = [];
    }

    /**
     * Placeholder methods for other templates (to be implemented)
     */
    private function generateClassicTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        // TODO: Implement Classic template
        return $this->generateModernTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
    }

    private function generateMinimalTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        // TODO: Implement Minimal template
        return $this->generateModernTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
    }

    private function generateProfessionalTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        // TODO: Implement Professional template
        return $this->generateModernTemplateHtml($invoiceData, $companyData, $customization, $primaryColor, $headerBgColor, $fontFamily, $companyAddress, $customerAddress, $subtotal, $taxRate, $taxAmount, $total, $formatCurrency, $getTextColorForBackground);
    }

    private function generateCleanProfessionalTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        $showLogo = $customization['show_logo'] ?? true;
        $logoUrl = $this->processLogoUrl($companyData['logo_url'] ?? null);
        
        Log::info('Playwright Clean template logo processing', [
            'original_logo_url' => $companyData['logo_url'] ?? null,
            'processed_logo_url' => $logoUrl,
            'show_logo' => $showLogo,
            'company_data' => $companyData,
            'customization' => $customization
        ]);
        
        // Extract font name for Google Fonts import (same approach as Modern template)
        $fontName = explode(',', $fontFamily)[0];
        $fontName = trim(str_replace(['"', "'"], '', $fontName));
        $googleFontsUrl = '';
        
        // Only load Google Fonts for common custom fonts
        $customFonts = ['Inter', 'Playfair Display', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Merriweather'];
        if (in_array($fontName, $customFonts)) {
            $googleFontsUrl = '@import url(\'https://fonts.googleapis.com/css2?family=' . str_replace(' ', '+', $fontName) . ':wght@300;400;500;600;700&display=swap\');';
        }
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <style>
        ' . $googleFontsUrl . '
        /* Ensure print styles match screen styles exactly */
        @media print {
            body { 
                -webkit-print-color-adjust: exact; 
                color-adjust: exact; 
                print-color-adjust: exact;
            }
        }
        
        /* Page margins and spacing */
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            margin: 0;
            padding: 0;
            min-height: 100vh;
            background: #fff;
            word-wrap: break-word;
            overflow-wrap: break-word;
            font-family: ' . $fontFamily . ';
            line-height: 1.5;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }
        
        /* Text wrapping for all elements */
        h1, h2, h3, h4, h5, h6, p, div, span, td, th, li, label {
            word-wrap: break-word;
            overflow-wrap: break-word;
            word-break: break-word;
            max-width: 100%;
        }
        
        .main-container {
            padding: 0.5rem 1rem;
            padding-bottom: 1.5rem; /* Bottom margin to prevent content from reaching page edge */
            min-height: calc(100vh - 1.5rem);
        }
        
        /* Layout utilities */
        .flex { display: flex; }
        .grid { display: grid; }
        .items-center { align-items: center; }
        .items-start { align-items: flex-start; }
        .justify-between { justify-content: space-between; }
        .justify-end { justify-content: flex-end; }
        .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
        .md\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .md\:col-span-2 { grid-column: span 2 / span 2; }
        .gap-4 { gap: 16px; }
        .space-x-4 > * + * { margin-left: 16px; }
        .space-x-2 > * + * { margin-left: 8px; }
        .space-y-2 > * + * { margin-top: 8px; }
        .space-y-1 > * + * { margin-top: 4px; }
        .w-full { width: 100%; }
        .w-24 { width: 96px; }
        .w-32 { width: 128px; }
        .w-80 { width: 320px; }
        
        /* Spacing utilities */
        .mt-1 { margin-top: 4px; }
        .mt-2 { margin-top: 8px; }
        .mt-4 { margin-top: 16px; }
        .mt-6 { margin-top: 24px; }
        .mb-2 { margin-bottom: 8px; }
        .mb-3 { margin-bottom: 12px; }
        .mb-0\.5 { margin-bottom: 2px; }
        .mb-4 { margin-bottom: 16px; }
        .mb-6 { margin-bottom: 24px; }
        .mb-12 { margin-bottom: 48px; }
        .py-1 { padding-top: 4px; padding-bottom: 4px; }
        .py-2 { padding-top: 8px; padding-bottom: 8px; }
        .py-3 { padding-top: 12px; padding-bottom: 12px; }
        .py-4 { padding-top: 16px; padding-bottom: 16px; }
        .px-8 { padding-left: 32px; padding-right: 32px; }
        .p-6 { padding: 24px; }
        
        /* Text utilities */
        .text-xs { font-size: 12px; }
        .text-sm { font-size: 14px; }
        .text-base { font-size: 16px; }
        .text-lg { font-size: 18px; }
        .text-xl { font-size: 20px; }
        .text-2xl { font-size: 24px; }
        .text-3xl { font-size: 30px; }
        .text-4xl { font-size: 36px; line-height: 40px; }
        .font-semibold { font-weight: 600; }
        .font-medium { font-weight: 500; }
        .font-bold { font-weight: 700; }
        .font-light { font-weight: 300; }
        .text-gray-500 { color: #6b7280; }
        .text-gray-600 { color: #4b5563; }
        .text-gray-700 { color: #374151; }
        .text-gray-900 { color: #111827; }
        .text-right { text-align: right; }
        .text-left { text-align: left; }
        .text-center { text-align: center; }
        .text-blue-600 { color: #2563eb; }
        .text-blue-800 { color: #1e40af; }
        .underline { text-decoration: underline; }
        .uppercase { text-transform: uppercase; }
        .tracking-wide { letter-spacing: 0.025em; }
        .italic { font-style: italic; }
        
        /* Border utilities */
        .border { border: 1px solid; }
        .border-t { border-top: 1px solid #e5e7eb; }
        .border-t-2 { border-top: 2px solid; }
        .border-b { border-bottom: 1px solid; }
        .border-gray-200 { border-color: #e5e7eb; }
        .border-gray-100 { border-color: #f3f4f6; }
        .rounded-lg { border-radius: 8px; }
        
        /* Background utilities */
        .bg-gray-50 { background: #f9fafb; }
        
        /* Table styling */
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 0; }
        th { background: #f9fafb; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
        td { border-bottom: 1px solid #e5e7eb; }
        
        /* Logo constraints - CRITICAL for preventing giant logos */
        .company-logo { 
            max-width: 180px !important; 
            max-height: 80px !important; 
            width: auto !important; 
            height: auto !important; 
            object-fit: contain !important;
            display: block;
        }
    </style>
</head>
<body class="bg-white" style="font-family: ' . $fontFamily . ';">
    <div class="main-container">
        <!-- Clean Header - Narrow layout with contact info -->
        <div class="py-3 px-8' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? ' rounded-lg' : '') . '" style="background-color: ' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? ($customization['header_background_color'] ?? '#f9fafb') : 'transparent') . '; border-bottom: ' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? 'none' : '1px solid #e5e7eb') . ';">
            <div class="flex justify-between items-center">
                <!-- Left: Logo and Company Info -->
                <div class="flex items-center space-x-4">
                    ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" class="company-logo">' : '') . '
                    <div class="text-sm" style="font-family: ' . $fontFamily . ';">
                        <div class="font-semibold" style="color: ' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? $getTextColorForBackground($customization['header_background_color'] ?? '#f9fafb') : '#111827') . ';">
                            ' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '
                        </div>
                        ' . ($companyAddress ? '<div class="mt-1" style="color: ' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? $getTextColorForBackground($customization['header_background_color'] ?? '#f9fafb', true) : '#6b7280') . '; white-space: pre-line;">' . $companyAddress . '</div>' : '') . '
                        ' . (($customization['show_tax_number'] ?? true) && $companyData['tax_id'] ? '<div class="mt-1" style="color: ' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? $getTextColorForBackground($customization['header_background_color'] ?? '#f9fafb', true) : '#6b7280') . ';">Tax ID: ' . htmlspecialchars($companyData['tax_id']) . '</div>' : '') . '
                    </div>
                </div>

                <!-- Right: Contact Info -->
                <div class="text-right text-sm space-y-1" style="font-family: ' . $fontFamily . '; color: ' . (($customization['header_background_color'] ?? '#f9fafb') !== '#ffffff' && ($customization['header_background_color'] ?? '#f9fafb') !== 'transparent' && strtolower($customization['header_background_color'] ?? '#f9fafb') !== '#fff' ? $getTextColorForBackground($customization['header_background_color'] ?? '#f9fafb', true) : '#6b7280') . ';">
                    ' . ($companyData['email'] ? '<div class="flex items-center justify-end space-x-2">
                        <svg style="width: 14px; height: 14px;" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path>
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path>
                        </svg>
                        <span>' . htmlspecialchars($companyData['email']) . '</span>
                    </div>' : '') . '
                    ' . ($companyData['phone'] ? '<div class="flex items-center justify-end space-x-2">
                        <svg style="width: 14px; height: 14px;" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path>
                        </svg>
                        <span>' . htmlspecialchars($companyData['phone']) . '</span>
                    </div>' : '') . '
                    ' . ($companyData['website'] ? '<div class="flex items-center justify-end space-x-2">
                        <svg style="width: 14px; height: 14px;" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.56-.5-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm3.971 5c-.089-1.546-.383-2.97-.837-4.118A6.004 6.004 0 0115.917 9h-1.946zm-2.003 2H8.032c.093 1.414.377 2.649.766 3.556.24.56.5.948.737 1.182.233.23.389.262.465.262.076 0 .232-.032.465-.262.238-.234.498-.623.737-1.182.389-.907.673-2.142.766-3.556zm1.166 4.118c.454-1.147.748-2.572.837-4.118h1.946a6.004 6.004 0 01-2.783 4.118zm-6.268 0C6.412 13.97 6.118 12.546 6.03 11H4.083a6.004 6.004 0 002.783 4.118z"></path>
                        </svg>
                        <span>' . htmlspecialchars($companyData['website']) . '</span>
                    </div>' : '') . '
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="p-6">
            <!-- Invoice Title and Details Section -->
            <div class="flex justify-between items-start mb-12">
                <!-- Left: Recipient -->
                <div>
                    <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3" style="font-family: ' . $fontFamily . ';">
                        Recipient
                    </h3>
                    <div class="text-gray-900" style="font-family: ' . $fontFamily . ';">
                        <div class="font-semibold text-xl mb-3">' . htmlspecialchars($invoiceData['customer_name'] ?? 'No client name') . '</div>
                        ' . ($customerAddress ? '<div class="text-sm text-gray-600 space-y-1 mb-3" style="white-space: pre-line;">' . $customerAddress . '</div>' : '') . '
                        ' . ($invoiceData['customer_email'] ? '<div class="flex items-center space-x-2 mt-2 text-sm text-gray-600">
                            <svg style="width: 14px; height: 14px;" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path>
                                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path>
                            </svg>
                            <span>' . htmlspecialchars($invoiceData['customer_email']) . '</span>
                        </div>' : '') . '
                        ' . ($invoiceData['customer_phone'] ? '<div class="flex items-center space-x-2 mt-1 text-sm text-gray-600">
                            <svg style="width: 14px; height: 14px;" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path>
                            </svg>
                            <span>' . htmlspecialchars($invoiceData['customer_phone']) . '</span>
                        </div>' : '') . '
                    </div>
                </div>

                <!-- Right: Invoice Details -->
                <div class="text-right">
                    <h1 class="text-4xl font-light mb-4 text-gray-900" style="font-family: ' . $fontFamily . ';">
                        Invoice
                    </h1>
                    <div class="space-y-2" style="font-family: ' . $fontFamily . ';">
                        <div>
                            <div class="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Invoice No.</div>
                            <div class="font-semibold text-xl">' . htmlspecialchars($invoiceData['invoice_number'] ?? 'Draft') . '</div>
                        </div>
                        <div>
                            <div class="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Invoice Date</div>
                            <div class="text-lg text-gray-900">' . date('F j, Y', strtotime($invoiceData['issue_date'] ?? 'now')) . '</div>
                        </div>
                        <div>
                            <div class="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Due Date</div>
                            <div class="text-lg text-gray-900">' . date('F j, Y', strtotime($invoiceData['due_date'] ?? '+30 days')) . '</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Items Table -->
            <div class="mb-12">
                <table class="w-full" style="table-layout: fixed;">
                    <thead>
                        <tr class="border-b border-gray-200">
                            <th class="text-left py-4 font-medium text-gray-500 text-sm" style="font-family: ' . $fontFamily . '; width: 60%;">
                                Task description
                            </th>
                            <th class="text-center py-4 font-medium text-gray-500 text-sm w-24" style="font-family: ' . $fontFamily . ';">
                                Hours
                            </th>
                            <th class="text-center py-4 font-medium text-gray-500 text-sm w-32" style="font-family: ' . $fontFamily . ';">
                                Rate
                            </th>
                            <th class="text-right py-4 font-medium text-gray-500 text-sm w-32" style="font-family: ' . $fontFamily . ';">
                                Amount
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        ' . implode('', array_map(function($item) use ($fontFamily, $formatCurrency) {
                            return '<tr class="border-b border-gray-100">
                                <td class="py-3">
                                    <div class="font-medium text-lg text-gray-900" style="font-family: ' . $fontFamily . ';">
                                        ' . htmlspecialchars($item['description'] ?? 'No description') . '
                                    </div>
                                    ' . (!empty($item['notes']) ? '<div class="text-sm text-gray-500 mt-1 italic" style="font-family: ' . $fontFamily . '; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word; max-width: 100%;">' . htmlspecialchars($this->formatNotesWithLineBreaks($item['notes'])) . '</div>' : '') . '
                                </td>
                                <td class="py-3 text-center text-gray-900 text-lg" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['quantity'] ?? 1) . '</td>
                                <td class="py-3 text-center text-gray-900 text-lg" style="font-family: ' . $fontFamily . ';">' . $formatCurrency($item['rate'] ?? 0) . '</td>
                                <td class="py-3 text-right font-semibold text-gray-900 text-lg" style="font-family: ' . $fontFamily . ';">
                                    ' . $formatCurrency($item['amount'] ?? 0) . '
                                    ' . (($item['tax_rate'] ?? 0) > 0 ? '<div style="font-size: 10px; color: #666; margin-top: 2px;">Tax: ' . htmlspecialchars($item['tax_rate']) . '%</div>' : '') . '
                                </td>
                            </tr>';
                        }, $invoiceData['items'] ?? [])) . '
                    </tbody>
                </table>
            </div>

            <!-- Totals Section -->
            <div class="flex justify-end mb-12">
                <div class="w-80 space-y-3" style="font-family: ' . $fontFamily . ';">
                    <div class="flex justify-between py-2 text-base">
                        <span class="text-gray-500">Subtotal</span>
                        <span class="text-gray-900">' . $formatCurrency($subtotal) . '</span>
                    </div>
                    
                    ' . ($taxAmount > 0 ? '<div class="flex justify-between py-2 text-base">
                        <span class="text-gray-500">Tax</span>
                        <span class="text-gray-900">' . $formatCurrency($taxAmount) . '</span>
                    </div>' : '') . '

                    <div class="flex justify-between py-3 border-t border-gray-200">
                        <span class="text-xl font-medium text-gray-900">Total</span>
                        <span class="text-xl font-semibold text-gray-900">' . $formatCurrency($total) . '</span>
                    </div>
                </div>
            </div>

            ' . ($invoiceData['notes'] ? '<div class="mt-4">
                <h3 class="text-sm font-semibold text-gray-700 mb-2" style="font-family: ' . $fontFamily . ';">Notes</h3>
                <div class="text-sm text-gray-600" style="font-family: ' . $fontFamily . ';">
                    ' . nl2br(htmlspecialchars($invoiceData['notes'])) . '
                </div>
            </div>' : '') . '

            <!-- Payment Details -->
            ' . (isset($invoiceData['payment_details']) && ($invoiceData['payment_details']['iban'] || $invoiceData['payment_details']['bic'] || $invoiceData['payment_details']['sort_code'] || $invoiceData['payment_details']['account_number'] || $invoiceData['payment_details']['payment_link']) ? '
            <div class="mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
                <div class="text-sm text-gray-600 mb-4 text-left" style="font-family: ' . $fontFamily . ';">
                    Transfer the amount to the account below. Please include invoice number on your reference.
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    ' . (isset($invoiceData['payment_details']['iban']) && $invoiceData['payment_details']['iban'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">IBAN</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['iban']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['bic']) && $invoiceData['payment_details']['bic'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">BIC</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['bic']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['sort_code']) && $invoiceData['payment_details']['sort_code'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">Sort Code</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['sort_code']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['account_number']) && $invoiceData['payment_details']['account_number'] ? '
                    <div>
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">Account Number</div>
                        <div class="font-semibold text-gray-900" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['payment_details']['account_number']) . '</div>
                    </div>' : '') . '
                    ' . (isset($invoiceData['payment_details']['payment_link']) && $invoiceData['payment_details']['payment_link'] ? '
                    <div class="md:col-span-2">
                        <div class="text-xs text-gray-500 uppercase tracking-wide mb-1 font-medium">Payment Link</div>
                        <a href="' . htmlspecialchars($invoiceData['payment_details']['payment_link']) . '" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline font-semibold" style="font-family: ' . $fontFamily . ';">
                            ' . htmlspecialchars($invoiceData['payment_details']['payment_link']) . '
                        </a>
                    </div>' : '') . '
                </div>
            </div>' : '') . '
        </div>
    </div>
    </div>
</body>
</html>';
    }

    /**
     * Get available PDF templates
     */
    public function getAvailableTemplates(): array
    {
        return [
            'modern' => [
                'name' => 'Modern',
                'description' => 'Clean and contemporary design with bold typography'
            ],
            'clean' => [
                'name' => 'Clean',
                'description' => 'Spacious and elegant design'
            ]
        ];
    }

    /**
     * Get template configuration
     */
    public function getTemplateConfig(string $templateName): ?array
    {
        $configs = [
            'modern' => [
                'name' => 'Modern',
                'description' => 'Clean and contemporary design with bold typography',
                'category' => 'modern',
                'is_customizable' => true,
                'default_colors' => [
                    'primary' => '#2563eb',
                    'secondary' => '#64748b',
                    'accent' => '#f59e0b'
                ]
            ],
            'clean' => [
                'name' => 'Clean',
                'description' => 'Spacious and elegant design',
                'category' => 'clean',
                'is_customizable' => true,
                'default_colors' => [
                    'primary' => '#2563eb',
                    'secondary' => '#64748b',
                    'accent' => '#f59e0b'
                ]
            ],
        ];

        return $configs[$templateName] ?? null;
    }
}
