<?php

namespace App\Services;

use LightnCandy\LightnCandy;
use Symfony\Component\Process\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Exception;
use RuntimeException;

class PdfGenerationService
{
    protected $templatePath;
    protected $storageDisk;
    protected $executablePath;
    protected $timeout;
    protected $browserInstances = [];
    protected $maxBrowserInstances = 5;

    public function __construct()
    {
        $this->templatePath = base_path('app/Templates/PDF/');
        $this->storageDisk = Storage::disk('public');
        
        // Configuration from environment or defaults
        $this->executablePath = env('PUPPETEER_EXECUTABLE_PATH', '/usr/bin/google-chrome-stable');
        $this->timeout = env('PDF_GENERATION_TIMEOUT', 30000); // 30 seconds default
        
        // Ensure template directory exists
        if (!is_dir($this->templatePath)) {
            mkdir($this->templatePath, 0755, true);
        }
        
        // Validate Chrome executable
        $this->validateChromeExecutable();
    }

        /**
         * Generate PDF invoice using Puppeteer and Handlebars template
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
        $tempFiles = [];
        
        try {
            Log::info('Starting PDF generation', [
                'invoice_number' => $invoiceData['invoice_number'] ?? 'unknown',
                'company' => $companyData['name'] ?? 'unknown'
            ]);

            // Validate input data
            $this->validateInputData($invoiceData, $companyData, $customization);
            
            // Prepare template data
            $templateData = $this->prepareTemplateData($invoiceData, $companyData, $customization);
            
                // Generate HTML from Handlebars template with fallbacks
                $html = $this->renderTemplateWithFallbacks($templateName, $templateData);
            
            // Generate PDF using Puppeteer with browser instance management
            $pdfPath = $this->generatePdfWithPuppeteer($html, $customization, $tempFiles);
            
            $duration = microtime(true) - $startTime;
            Log::info('PDF generation completed successfully', [
                'pdf_path' => $pdfPath,
                'duration' => round($duration, 2) . 's'
            ]);
            
            return $pdfPath;
            
        } catch (Exception $e) {
            $duration = microtime(true) - $startTime;
            Log::error('PDF generation failed', [
                'error' => $e->getMessage(),
                'duration' => round($duration, 2) . 's',
                'trace' => $e->getTraceAsString()
            ]);
            
            // Clean up temporary files
            $this->cleanupTempFiles($tempFiles);
            
            throw new Exception('Failed to generate PDF: ' . $e->getMessage());
        }
    }

    /**
     * Validate Chrome executable exists and is accessible
     */
    private function validateChromeExecutable(): void
    {
        if (!file_exists($this->executablePath)) {
            throw new RuntimeException("Chrome executable not found at: {$this->executablePath}");
        }
        
        if (!is_executable($this->executablePath)) {
            throw new RuntimeException("Chrome executable is not executable: {$this->executablePath}");
        }
        
        // Test Chrome version
        $output = [];
        $returnCode = 0;
        exec("{$this->executablePath} --version 2>&1", $output, $returnCode);
        
        if ($returnCode !== 0) {
            throw new RuntimeException("Chrome executable test failed: " . implode("\n", $output));
        }
        
        Log::info('Chrome executable validated', [
            'path' => $this->executablePath,
            'version' => $output[0] ?? 'unknown'
        ]);
    }

    /**
     * Validate input data for PDF generation
     * Enhanced validation to match frontend requirements
     */
    private function validateInputData(array $invoiceData, array $companyData, array $customization): void
    {
        $errors = [];
        
        // Validate required invoice data
        if (empty($invoiceData['invoice_number'])) {
            $errors[] = 'Invoice number is required';
        }
        
        if (empty($invoiceData['items']) || !is_array($invoiceData['items'])) {
            $errors[] = 'Invoice items are required';
        }
        
        // Validate company data
        if (empty($companyData['name'])) {
            $errors[] = 'Company name is required';
        }
        
        // Validate items structure - support both frontend and backend formats
        if (isset($invoiceData['items'])) {
            foreach ($invoiceData['items'] as $index => $item) {
                if (!isset($item['description']) || empty($item['description'])) {
                    $errors[] = "Item {$index}: description is required";
                }
                if (!isset($item['quantity']) || !is_numeric($item['quantity'])) {
                    $errors[] = "Item {$index}: quantity must be numeric";
                }
                // Support both 'rate' and 'price' fields
                if (!isset($item['rate']) && !isset($item['price'])) {
                    $errors[] = "Item {$index}: rate/price is required";
                }
                if (isset($item['rate']) && !is_numeric($item['rate'])) {
                    $errors[] = "Item {$index}: rate must be numeric";
                }
                if (isset($item['price']) && !is_numeric($item['price'])) {
                    $errors[] = "Item {$index}: price must be numeric";
                }
            }
        }
        
        // Validate customization data
        if (isset($customization['primary_color']) && !preg_match('/^#[0-9A-Fa-f]{6}$/', $customization['primary_color'])) {
            $errors[] = 'Primary color must be a valid hex color';
        }
        
        if (isset($customization['header_background_color']) && !preg_match('/^#[0-9A-Fa-f]{6}$/', $customization['header_background_color'])) {
            $errors[] = 'Header background color must be a valid hex color';
        }
        
        if (!empty($errors)) {
            Log::error('PDF generation validation failed', ['errors' => $errors]);
            throw new Exception('Validation failed: ' . implode(', ', $errors));
        }
    }

    /**
     * Prepare template data for Handlebars with comprehensive calculations
     * Enhanced to match frontend data structure exactly
     */
    private function prepareTemplateData(array $invoiceData, array $companyData, array $customization): array
    {
        try {
            // Calculate totals with error handling - match frontend calculation logic
            $subtotal = 0;
            $items = $invoiceData['items'] ?? [];
            
            foreach ($items as $item) {
                $quantity = floatval($item['quantity'] ?? 1);
                $rate = floatval($item['rate'] ?? $item['price'] ?? 0); // Support both 'rate' and 'price'
                $amount = floatval($item['amount'] ?? ($quantity * $rate)); // Support both 'amount' and calculated
                $subtotal += $amount;
                
                // Ensure item has all required fields
                $item['quantity'] = $quantity;
                $item['rate'] = $rate;
                $item['amount'] = $amount;
                $item['total'] = number_format($amount, 2);
                $item['notes'] = $item['notes'] ?? '';
            }
            
            $taxRate = floatval($invoiceData['tax_rate'] ?? 0);
            $taxAmount = $subtotal * ($taxRate / 100);
            $total = $subtotal + $taxAmount;
            
            // Format dates with fallbacks - match frontend format
            $issueDate = $this->formatDate($invoiceData['issue_date'] ?? null);
            $dueDate = $this->formatDate($invoiceData['due_date'] ?? null, '+30 days');
            
            // Enhanced data structure to match frontend exactly
            return [
                'invoice' => [
                    'number' => $invoiceData['invoice_number'] ?? 'INV-' . date('Ymd'),
                    'invoiceNumber' => $invoiceData['invoice_number'] ?? 'INV-' . date('Ymd'), // Frontend uses camelCase
                    'issue_date' => $issueDate,
                    'issueDate' => $issueDate, // Frontend uses camelCase
                    'due_date' => $dueDate,
                    'dueDate' => $dueDate, // Frontend uses camelCase
                    'status' => $invoiceData['status'] ?? 'Draft',
                    'notes' => $invoiceData['notes'] ?? '',
                    'items' => $items,
                    'subtotal' => number_format($subtotal, 2),
                    'tax_rate' => $taxRate,
                    'taxRate' => $taxRate, // Frontend uses camelCase
                    'tax_amount' => number_format($taxAmount, 2),
                    'taxAmount' => number_format($taxAmount, 2), // Frontend uses camelCase
                    'total' => number_format($total, 2),
                    'currency' => $companyData['currency'] ?? 'USD',
                    'currency_symbol' => $this->getCurrencySymbol($companyData['currency'] ?? 'USD'),
                    'totals' => [ // Frontend structure
                        'subtotal' => $subtotal,
                        'taxRate' => $taxRate,
                        'taxAmount' => $taxAmount,
                        'total' => $total
                    ]
                ],
                'company' => [
                    'name' => $companyData['name'] ?? 'Your Company',
                    'companyName' => $companyData['name'] ?? 'Your Company', // Frontend uses camelCase
                    'email' => $companyData['email'] ?? '',
                    'phone' => $companyData['phone'] ?? '',
                    'website' => $companyData['website'] ?? '',
                    'address' => [
                        'line1' => $companyData['address_line1'] ?? '',
                        'line2' => $companyData['address_line2'] ?? '',
                        'city' => $companyData['city'] ?? '',
                        'state' => $companyData['state'] ?? '',
                        'postal_code' => $companyData['postal_code'] ?? '',
                        'country' => $companyData['country'] ?? ''
                    ],
                    'logo_url' => $companyData['logo_url'] ?? null,
                    'logo' => $companyData['logo_url'] ?? null // Frontend uses 'logo'
                ],
                'customer' => [
                    'name' => $invoiceData['customer_name'] ?? '',
                    'email' => $invoiceData['customer_email'] ?? '',
                    'phone' => $invoiceData['customer_phone'] ?? '',
                    'address' => [
                        'line1' => $invoiceData['customer_address'] ?? '',
                        'city' => $invoiceData['customer_city'] ?? '',
                        'state' => $invoiceData['customer_state'] ?? '',
                        'postal_code' => $invoiceData['customer_zip_code'] ?? '',
                        'country' => $invoiceData['customer_country'] ?? ''
                    ]
                ],
                'customization' => [
                    'primary_color' => $customization['primary_color'] ?? '#96ff01',
                    'primaryColor' => $customization['primary_color'] ?? '#96ff01', // Frontend uses camelCase
                    'font_family' => $customization['font_family'] ?? 'Arial, sans-serif',
                    'fontFamily' => $customization['font_family'] ?? 'Arial, sans-serif', // Frontend uses camelCase
                    'header_background_color' => $customization['header_background_color'] ?? '#96ff01',
                    'headerBackgroundColor' => $customization['header_background_color'] ?? '#96ff01', // Frontend uses camelCase
                    'show_logo' => $customization['show_logo'] ?? true,
                    'showLogo' => $customization['show_logo'] ?? true, // Frontend uses camelCase
                    'show_tax_number' => $customization['show_tax_number'] ?? false,
                    'showTaxNumber' => $customization['show_tax_number'] ?? false, // Frontend uses camelCase
                    'show_payment_terms' => $customization['show_payment_terms'] ?? false,
                    'showPaymentTerms' => $customization['show_payment_terms'] ?? false, // Frontend uses camelCase
                    'show_notes' => $customization['show_notes'] ?? true,
                    'showNotes' => $customization['show_notes'] ?? true, // Frontend uses camelCase
                    'show_item_codes' => $customization['show_item_codes'] ?? false,
                    'showItemCodes' => $customization['show_item_codes'] ?? false, // Frontend uses camelCase
                    'show_company_address' => $customization['show_company_address'] ?? true,
                    'showCompanyAddress' => $customization['show_company_address'] ?? true, // Frontend uses camelCase
                    'show_website' => $customization['show_website'] ?? true,
                    'showWebsite' => $customization['show_website'] ?? true, // Frontend uses camelCase
                    'show_contact_info' => $customization['show_contact_info'] ?? true,
                    'showContactInfo' => $customization['show_contact_info'] ?? true // Frontend uses camelCase
                ]
            ];
        } catch (Exception $e) {
            Log::error('Error preparing template data', ['error' => $e->getMessage()]);
            throw new Exception('Failed to prepare template data: ' . $e->getMessage());
        }
    }

    /**
     * Format date with fallback
     */
    private function formatDate(?string $date, string $fallback = null): string
    {
        try {
            if ($date) {
                return date('F j, Y', strtotime($date));
            }
            
            if ($fallback) {
                return date('F j, Y', strtotime($fallback));
            }
            
            return date('F j, Y');
        } catch (Exception $e) {
            Log::warning('Date formatting failed', ['date' => $date, 'error' => $e->getMessage()]);
            return date('F j, Y');
        }
    }

    /**
     * Render Handlebars template with fallbacks using LightNCandy
     * Enhanced with caching for better performance
     */
    private function renderTemplateWithFallbacks(string $templateName, array $data): string
    {
        $templateFile = $this->templatePath . '/' . $templateName . '/template.html';
        
        // Try primary template with caching
        if (file_exists($templateFile)) {
            try {
                $template = $this->getCachedTemplate($templateName, $data);
                return $this->compileTemplateWithLightNCandy($template, $data);
            } catch (Exception $e) {
                Log::warning('Primary template failed', ['template' => $templateFile, 'error' => $e->getMessage()]);
            }
        }
        
        // Try fallback template
        $fallbackTemplate = $this->getFallbackTemplate();
        if ($fallbackTemplate) {
            Log::info('Using fallback template', ['template' => $templateName]);
            return $this->compileTemplateWithLightNCandy($fallbackTemplate, $data);
        }
        
        throw new Exception("Template not found: {$templateName}");
    }

    /**
     * Get cached template content for better performance
     */
    private function getCachedTemplate(string $templateName, array $data): string
    {
        $templateFile = $this->templatePath . '/' . $templateName . '/template.html';
        $cacheKey = "template_{$templateName}_" . md5(filemtime($templateFile));
        
        return Cache::remember($cacheKey, 3600, function() use ($templateFile) {
            if (!file_exists($templateFile)) {
                throw new Exception("Template file not found: {$templateFile}");
            }
            return file_get_contents($templateFile);
        });
    }

    /**
     * Get fallback template content
     */
    private function getFallbackTemplate(): ?string
    {
        return '<!DOCTYPE html>
<html>
<head>
    <title>Invoice</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
        .header { border-bottom: 2px solid #96ff01; padding-bottom: 20px; margin-bottom: 30px; }
        .company-name { font-size: 24px; font-weight: bold; color: #96ff01; }
        .invoice-title { font-size: 28px; font-weight: bold; text-align: right; color: #333; }
        .details { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .bill-to, .invoice-info { width: 48%; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .items-table th, .items-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .items-table th { background-color: #f8f8f8; font-weight: bold; }
        .totals { text-align: right; margin-top: 20px; }
        .total-row { font-size: 18px; font-weight: bold; color: #96ff01; }
    </style>
</head>
<body>
    <div class="header">
        <div class="company-name">{{company.name}}</div>
        <div class="invoice-title">INVOICE</div>
    </div>
    
    <div class="details">
        <div class="bill-to">
            <h3>Bill To:</h3>
            <p>{{customer.name}}<br>
            {{customer.address.line1}}<br>
            {{customer.address.city}}, {{customer.address.state}} {{customer.address.postal_code}}<br>
            {{customer.address.country}}</p>
        </div>
        <div class="invoice-info">
            <h3>Invoice Details:</h3>
            <p><strong>Invoice #:</strong> {{invoice.number}}<br>
            <strong>Issue Date:</strong> {{invoice.issue_date}}<br>
            <strong>Due Date:</strong> {{invoice.due_date}}</p>
        </div>
    </div>
    
    <table class="items-table">
        <thead>
            <tr>
                <th>Description</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            {{#each invoice.items}}
            <tr>
                <td>{{description}}</td>
                <td>{{quantity}}</td>
                <td>{{currency_symbol}}{{price}}</td>
                <td>{{currency_symbol}}{{total}}</td>
            </tr>
            {{/each}}
        </tbody>
    </table>
    
    <div class="totals">
        <p>Subtotal: {{currency_symbol}}{{invoice.subtotal}}</p>
        {{#if invoice.tax_rate}}
        <p>Tax ({{invoice.tax_rate}}%): {{currency_symbol}}{{invoice.tax_amount}}</p>
        {{/if}}
        <p class="total-row">Total: {{currency_symbol}}{{invoice.total}}</p>
    </div>
    
    {{#if invoice.notes}}
    <div style="margin-top: 30px;">
        <h3>Notes:</h3>
        <p>{{invoice.notes}}</p>
    </div>
    {{/if}}
    
    <div style="text-align: center; margin-top: 50px; color: #666;">
        Thank you for your business!
    </div>
</body>
</html>';
    }

    /**
     * Compile template using LightNCandy
     */
    private function compileTemplateWithLightNCandy(string $template, array $data): string
    {
        try {
            // Compile template with LightNCandy
            $php = LightnCandy::compile($template, [
                'flags' => LightnCandy::FLAG_ERROR_EXCEPTION | LightnCandy::FLAG_HANDLEBARS,
                'helpers' => [
                    'formatCurrency' => function($amount, $currency = 'USD') {
                        return $this->getCurrencySymbol($currency) . number_format($amount, 2);
                    },
                    'formatDate' => function($date) {
                        return $this->formatDate($date);
                    }
                ]
            ]);
            
            // Create render function
            $renderer = LightnCandy::prepare($php);
            
            // Render template with data
            return $renderer($data);
            
        } catch (Exception $e) {
            Log::error('LightNCandy template compilation failed', ['error' => $e->getMessage()]);
            throw new Exception('Template compilation failed: ' . $e->getMessage());
        }
    }

    /**
     * Enhanced template compiler with better error handling (fallback)
     */
    private function compileTemplate(string $template, array $data): string
    {
        try {
            // Replace {{variable}} with values
            $html = preg_replace_callback('/\{\{([^}]+)\}\}/', function($matches) use ($data) {
                $key = trim($matches[1]);
                $value = $this->getNestedValue($data, $key);
                return $value !== null ? htmlspecialchars($value, ENT_QUOTES, 'UTF-8') : '';
            }, $template);
            
            // Handle {{#if condition}} blocks
            $html = preg_replace_callback('/\{\{#if\s+([^}]+)\}\}(.*?)\{\{\/if\}\}/s', function($matches) use ($data) {
                $condition = trim($matches[1]);
                $content = $matches[2];
                $value = $this->getNestedValue($data, $condition);
                
                if ($value && $value !== 'false' && $value !== '0' && $value !== '') {
                    return $content;
                }
                return '';
            }, $html);
            
            // Handle {{#each array}} blocks
            $html = preg_replace_callback('/\{\{#each\s+([^}]+)\}\}(.*?)\{\{\/each\}\}/s', function($matches) use ($data) {
                $arrayKey = trim($matches[1]);
                $content = $matches[2];
                $array = $this->getNestedValue($data, $arrayKey);
                
                if (!is_array($array)) {
                    return '';
                }
                
                $result = '';
                foreach ($array as $item) {
                    $itemHtml = $content;
                    $itemHtml = preg_replace_callback('/\{\{([^}]+)\}\}/', function($itemMatches) use ($item) {
                        $itemKey = trim($itemMatches[1]);
                        $value = $this->getNestedValue($item, $itemKey);
                        return $value !== null ? htmlspecialchars($value, ENT_QUOTES, 'UTF-8') : '';
                    }, $itemHtml);
                    $result .= $itemHtml;
                }
                
                return $result;
            }, $html);
            
            return $html;
        } catch (Exception $e) {
            Log::error('Template compilation failed', ['error' => $e->getMessage()]);
            throw new Exception('Template compilation failed: ' . $e->getMessage());
        }
    }

    /**
     * Get nested value from array using dot notation with error handling
     */
    private function getNestedValue(array $data, string $key)
    {
        try {
            $keys = explode('.', $key);
            $value = $data;
            
            foreach ($keys as $k) {
                if (is_array($value) && array_key_exists($k, $value)) {
                    $value = $value[$k];
                } else {
                    return null;
                }
            }
            
            return $value;
        } catch (Exception $e) {
            Log::warning('Error getting nested value', ['key' => $key, 'error' => $e->getMessage()]);
            return null;
        }
    }

    /**
     * Generate PDF using Puppeteer with comprehensive error handling and browser management
     */
    private function generatePdfWithPuppeteer(string $html, array $customization, array &$tempFiles): string
    {
        $tempHtmlFile = null;
        $tempPdfFile = null;
        $scriptFile = null;
        
        try {
            // Create temporary HTML file
            $tempHtmlFile = tempnam(sys_get_temp_dir(), 'invoice_html_') . '.html';
            $tempFiles[] = $tempHtmlFile;
            file_put_contents($tempHtmlFile, $html);
            
            // Create temporary PDF file
            $tempPdfFile = tempnam(sys_get_temp_dir(), 'invoice_pdf_') . '.pdf';
            $tempFiles[] = $tempPdfFile;
            
            // Enhanced Puppeteer script with error handling
            $puppeteerScript = "
            const puppeteer = require('/var/www/html/node_modules/puppeteer');
            const fs = require('fs');
            
            (async () => {
                let browser = null;
                try {
                    browser = await puppeteer.launch({
                        headless: true,
                        executablePath: '{$this->executablePath}',
                        args: [
                            '--no-sandbox',
                            '--disable-setuid-sandbox',
                            '--disable-dev-shm-usage',
                            '--disable-accelerated-2d-canvas',
                            '--no-first-run',
                            '--no-zygote',
                            '--disable-gpu'
                        ],
                        timeout: {$this->timeout}
                    });
                    
                    const page = await browser.newPage();
                    
                    // Set viewport for consistent rendering
                    await page.setViewport({
                        width: 1200,
                        height: 800,
                        deviceScaleFactor: 1
                    });
                    
                    // Load HTML content with timeout
                    const htmlContent = fs.readFileSync('{$tempHtmlFile}', 'utf8');
                    await page.setContent(htmlContent, { 
                        waitUntil: 'networkidle0',
                        timeout: {$this->timeout}
                    });
                    
                    // Wait for any images to load
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    // Generate PDF with enhanced options for exact match with live preview
                    const pdf = await page.pdf({
                        format: 'A4',
                        printBackground: true,
                        margin: {
                            top: '0mm',
                            right: '0mm',
                            bottom: '0mm',
                            left: '0mm'
                        },
                        displayHeaderFooter: false,
                        preferCSSPageSize: true,
                        scale: 1.0,
                        timeout: 30000,
                        // Ensure consistent rendering
                        width: '210mm',
                        height: '297mm'
                    });
                    
                    // Save PDF
                    fs.writeFileSync('{$tempPdfFile}', pdf);
                    
                    console.log('PDF generated successfully');
                    
                } catch (error) {
                    console.error('Puppeteer error:', error.message);
                    process.exit(1);
                } finally {
                    if (browser) {
                        await browser.close();
                    }
                }
            })();
            ";
            
            // Execute Puppeteer script
            $scriptFile = tempnam(sys_get_temp_dir(), 'puppeteer_script_') . '.js';
            $tempFiles[] = $scriptFile;
            file_put_contents($scriptFile, $puppeteerScript);
            
            $process = new Process(['node', $scriptFile]);
            $process->setTimeout(60); // 60 seconds timeout
            $process->run();
            
            if (!$process->isSuccessful()) {
                $errorOutput = $process->getErrorOutput();
                $output = $process->getOutput();
                throw new Exception("Puppeteer execution failed: {$errorOutput} {$output}");
            }
            
            if (!file_exists($tempPdfFile) || filesize($tempPdfFile) === 0) {
                throw new Exception('PDF file was not generated or is empty');
            }
            
            // Move to storage with proper directory structure
            $filename = 'invoices/invoice_' . uniqid() . '.pdf';
            $storagePath = storage_path('app/public/' . $filename);
            
            // Ensure directory exists
            $directory = dirname($storagePath);
            if (!is_dir($directory)) {
                mkdir($directory, 0755, true);
            }
            
            if (!rename($tempPdfFile, $storagePath)) {
                throw new Exception('Failed to move PDF to storage');
            }
            
            return $filename;
            
        } catch (Exception $e) {
            Log::error('Puppeteer PDF generation failed', [
                'error' => $e->getMessage(),
                'html_file' => $tempHtmlFile,
                'pdf_file' => $tempPdfFile
            ]);
            throw $e;
        }
    }

    /**
     * Clean up temporary files
     */
    private function cleanupTempFiles(array $tempFiles): void
    {
        foreach ($tempFiles as $file) {
            if (file_exists($file)) {
                try {
                    unlink($file);
                } catch (Exception $e) {
                    Log::warning('Failed to cleanup temp file', ['file' => $file, 'error' => $e->getMessage()]);
                }
            }
        }
    }

    /**
     * Get currency symbol with comprehensive support
     */
    private function getCurrencySymbol(string $currency): string
    {
        $symbols = [
            'USD' => '$', 'EUR' => '€', 'GBP' => '£', 'JPY' => '¥',
            'CAD' => 'C$', 'AUD' => 'A$', 'CHF' => 'CHF', 'CNY' => '¥',
            'SEK' => 'kr', 'NZD' => 'NZ$', 'MXN' => '$', 'SGD' => 'S$',
            'HKD' => 'HK$', 'NOK' => 'kr', 'TRY' => '₺', 'RUB' => '₽',
            'INR' => '₹', 'BRL' => 'R$', 'ZAR' => 'R', 'KRW' => '₩',
            'PLN' => 'zł', 'CZK' => 'Kč', 'HUF' => 'Ft', 'RON' => 'lei',
            'BGN' => 'лв', 'HRK' => 'kn', 'RSD' => 'дин', 'UAH' => '₴',
            'ILS' => '₪', 'AED' => 'د.إ', 'SAR' => 'ر.س', 'QAR' => 'ر.ق',
            'KWD' => 'د.ك', 'BHD' => 'د.ب', 'OMR' => 'ر.ع', 'JOD' => 'د.ا',
            'LBP' => 'ل.ل', 'EGP' => '£', 'MAD' => 'د.م.', 'TND' => 'د.ت',
            'DZD' => 'د.ج', 'LYD' => 'ل.د', 'ETB' => 'Br', 'KES' => 'KSh',
            'UGX' => 'USh', 'TZS' => 'TSh', 'ZMW' => 'ZK', 'BWP' => 'P',
            'NAD' => 'N$', 'SZL' => 'L', 'LSL' => 'L', 'MUR' => '₨',
            'SCR' => '₨', 'MVR' => 'ރ', 'LKR' => '₨', 'BDT' => '৳',
            'NPR' => '₨', 'PKR' => '₨', 'AFN' => '؋', 'IRR' => '﷼',
            'IQD' => 'ع.د', 'SYP' => '£', 'YER' => '﷼', 'KZT' => '₸',
            'UZS' => 'сўм', 'KGS' => 'сом', 'TJS' => 'SM', 'TMT' => 'T',
            'AZN' => '₼', 'AMD' => '֏', 'GEL' => '₾', 'MDL' => 'L',
            'BYN' => 'Br', 'MNT' => '₮', 'KHR' => '៛', 'LAK' => '₭',
            'MMK' => 'K', 'THB' => '฿', 'VND' => '₫', 'PHP' => '₱',
            'IDR' => 'Rp', 'MYR' => 'RM', 'BND' => 'B$', 'FJD' => 'FJ$',
            'TOP' => 'T$', 'WST' => 'WS$', 'VUV' => 'Vt', 'SBD' => 'SI$',
            'PGK' => 'K', 'NIO' => 'C$', 'GTQ' => 'Q', 'HNL' => 'L',
            'SVC' => '₡', 'CRC' => '₡', 'PAB' => 'B/.', 'PEN' => 'S/',
            'BOB' => 'Bs', 'CLP' => '$', 'ARS' => '$', 'UYU' => '$U',
            'PYG' => '₲', 'COP' => '$', 'VES' => 'Bs.S', 'GYD' => 'G$',
            'SRD' => '$', 'TTD' => 'TT$', 'BBD' => 'Bds$', 'JMD' => 'J$',
            'XCD' => '$', 'AWG' => 'ƒ', 'ANG' => 'ƒ', 'BZD' => 'BZ$',
            'KYD' => '$', 'BSD' => 'B$', 'BMD' => '$', 'DOP' => 'RD$',
            'HTG' => 'G', 'CUP' => '$', 'CUC' => '$', 'ISK' => 'kr'
        ];
        
        return $symbols[strtoupper($currency)] ?? '$';
    }

    /**
     * Get service health status
     */
    public function getHealthStatus(): array
    {
        $status = [
            'chrome_executable' => file_exists($this->executablePath) && is_executable($this->executablePath),
            'template_directory' => is_dir($this->templatePath),
            'storage_writable' => is_writable(storage_path('app/public')),
            'node_available' => $this->isNodeAvailable(),
            'puppeteer_installed' => file_exists('/var/www/html/node_modules/puppeteer'),
            'active_browser_instances' => count($this->browserInstances),
            'max_browser_instances' => $this->maxBrowserInstances
        ];
        
        $status['overall_health'] = !in_array(false, $status, true);
        
        return $status;
    }

    /**
     * Check if Node.js is available
     */
    private function isNodeAvailable(): bool
    {
        $output = [];
        $returnCode = 0;
        exec('node --version 2>&1', $output, $returnCode);
        return $returnCode === 0;
    }

    /**
     * Get available PDF templates
     */
    public function getAvailableTemplates(): array
    {
        $templates = [];
        $templateDirs = ['modern', 'classic', 'minimal', 'professional'];
        
        foreach ($templateDirs as $templateDir) {
            $configPath = $this->templatePath . '/' . $templateDir . '/config.json';
            if (file_exists($configPath)) {
                $config = json_decode(file_get_contents($configPath), true);
                if ($config) {
                    $templates[$templateDir] = $config;
                }
            }
        }
        
        return $templates;
    }

    /**
     * Get template configuration
     */
    public function getTemplateConfig(string $templateName): ?array
    {
        $configPath = $this->templatePath . '/' . $templateName . '/config.json';
        if (file_exists($configPath)) {
            return json_decode(file_get_contents($configPath), true);
        }
        return null;
    }

    /**
     * Cleanup browser instances (for maintenance)
     */
    public function cleanupBrowserInstances(): void
    {
        $this->browserInstances = [];
        Log::info('Browser instances cleaned up');
    }
}