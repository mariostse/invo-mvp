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
        $this->executablePath = env('PUPPETEER_EXECUTABLE_PATH', '/root/.cache/puppeteer/chrome/linux-140.0.7339.82/chrome-linux64/chrome');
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
            
            // Generate PDF directly from HTML (simpler approach)
            $html = $this->generateHtmlFromLivePreview($invoiceData, $companyData, $customization, $templateName);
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
                    'font_family' => $customization['font_family'] ?? 'Inter, sans-serif',
                    'fontFamily' => $customization['font_family'] ?? 'Inter, sans-serif', // Frontend uses camelCase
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
     * Generate PDF by capturing the actual live preview page
     * This ensures 100% exact matching with the frontend
     * Modern approach: Use Puppeteer to capture the live preview URL
     */
    private function generatePdfFromLivePreviewUrl(array $invoiceData, array $companyData, array $customization, string $templateName): string
    {
        try {
            // Create a temporary preview URL with all the data
            $previewUrl = $this->createPreviewUrl($invoiceData, $companyData, $customization, $templateName);
            
            // Use Puppeteer to capture the live preview page
            $pdfPath = $this->captureLivePreviewAsPdf($previewUrl, $templateName);
            
            return $pdfPath;
            
        } catch (Exception $e) {
            Log::error('Live preview PDF generation failed', ['error' => $e->getMessage()]);
            throw new Exception('Failed to generate PDF from live preview: ' . $e->getMessage());
        }
    }

    /**
     * Create a preview URL that serves the invoice with all styling
     * Uses the dedicated preview endpoint for exact frontend matching
     */
    private function createPreviewUrl(array $invoiceData, array $companyData, array $customization, string $templateName): string
    {
        // Use the internal Docker network URL for Puppeteer access
        // From inside the container, we need to use the internal IP
        $baseUrl = 'http://172.19.0.3:80'; // Use internal IP and port
        $previewUrl = $baseUrl . '/api/pdf-preview/' . $templateName; // Use API route to avoid CSRF
        
        // Add data as query parameters
        $params = [
            'invoice_data' => $invoiceData,
            'company_data' => $companyData,
            'customization' => $customization
        ];
        
        $queryString = http_build_query($params);
        $fullUrl = $previewUrl . '?' . $queryString;
        
        Log::info('Created preview URL', [
            'url' => $fullUrl,
            'template' => $templateName,
            'base_url' => $baseUrl
        ]);
        
        // Test if the preview endpoint is accessible
        $this->testPreviewEndpoint($baseUrl);
        
        return $fullUrl;
    }

    /**
     * Process logo URL to ensure it's accessible to Puppeteer
     */
    private function processLogoUrl(?string $logoUrl): ?string
    {
        if (!$logoUrl) {
            Log::info('No logo URL provided');
            return null;
        }

        Log::info('Processing logo URL', [
            'original_url' => $logoUrl,
            'url_length' => strlen($logoUrl),
            'starts_with_http' => strpos($logoUrl, 'http') === 0,
            'starts_with_data' => strpos($logoUrl, 'data:') === 0,
            'starts_with_slash' => strpos($logoUrl, '/') === 0
        ]);

        // If it's already a full URL, return as is
        if (strpos($logoUrl, 'http') === 0) {
            Log::info('Logo URL is already full URL');
            return $logoUrl;
        }

        // If it's a base64 data URL, return as is
        if (strpos($logoUrl, 'data:') === 0) {
            Log::info('Logo URL is base64 data URL');
            return $logoUrl;
        }

        // Convert storage path to base64 data URL for better compatibility with Puppeteer
        if (strpos($logoUrl, '/storage/') === 0 || strpos($logoUrl, 'storage/') === 0) {
            $filePath = str_replace('/storage/', '', $logoUrl);
            $filePath = str_replace('storage/', '', $filePath);
            
            Log::info('Converting storage path to base64', [
                'original_path' => $logoUrl,
                'file_path' => $filePath
            ]);
            
            try {
                $fullPath = storage_path('app/public/' . $filePath);
                Log::info('Full file path', ['path' => $fullPath, 'exists' => file_exists($fullPath)]);
                
                if (file_exists($fullPath)) {
                    $imageData = file_get_contents($fullPath);
                    $mimeType = mime_content_type($fullPath);
                    $base64 = base64_encode($imageData);
                    $dataUrl = 'data:' . $mimeType . ';base64,' . $base64;
                    
                    Log::info('Successfully converted to base64 data URL', [
                        'mime_type' => $mimeType,
                        'data_length' => strlen($base64)
                    ]);
                    
                    return $dataUrl;
                } else {
                    Log::warning('Logo file not found', ['path' => $fullPath]);
                    return null;
                }
            } catch (Exception $e) {
                Log::error('Failed to convert logo to base64', ['error' => $e->getMessage()]);
                return null;
            }
        }

        // If it's a relative path, try to convert to base64
        if (strpos($logoUrl, '/') === 0) {
            $filePath = public_path($logoUrl);
            Log::info('Trying to convert relative path to base64', [
                'original_path' => $logoUrl,
                'file_path' => $filePath,
                'exists' => file_exists($filePath)
            ]);
            
            try {
                if (file_exists($filePath)) {
                    $imageData = file_get_contents($filePath);
                    $mimeType = mime_content_type($filePath);
                    $base64 = base64_encode($imageData);
                    $dataUrl = 'data:' . $mimeType . ';base64,' . $base64;
                    
                    Log::info('Successfully converted relative path to base64');
                    return $dataUrl;
                }
            } catch (Exception $e) {
                Log::error('Failed to convert relative path to base64', ['error' => $e->getMessage()]);
            }
        }

        // Fallback: try to convert to full URL (may not work in Docker)
        $baseUrl = config('app.url', 'http://localhost:8000');
        $fullUrl = $baseUrl . '/' . ltrim($logoUrl, '/');
        Log::info('Fallback: converted to full URL', [
            'base_url' => $baseUrl,
            'full_url' => $fullUrl
        ]);
        return $fullUrl;
    }

    /**
     * Test if the preview endpoint is accessible
     */
    private function testPreviewEndpoint(string $baseUrl): void
    {
        try {
            $testUrl = $baseUrl . '/api/pdf-preview/modern';
            $context = stream_context_create([
                'http' => [
                    'timeout' => 5,
                    'method' => 'GET'
                ]
            ]);
            
            $result = @file_get_contents($testUrl, false, $context);
            
            if ($result === false) {
                Log::warning('Preview endpoint not accessible', [
                    'url' => $testUrl,
                    'error' => error_get_last()['message'] ?? 'Unknown error'
                ]);
            } else {
                Log::info('Preview endpoint accessible', ['url' => $testUrl]);
            }
        } catch (Exception $e) {
            Log::warning('Preview endpoint test failed', [
                'url' => $baseUrl,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Use Puppeteer to capture the live preview page as PDF
     */
    private function captureLivePreviewAsPdf(string $previewUrl, string $templateName): string
    {
        $tempFiles = [];
        
        try {
            // Generate PDF using the existing Puppeteer implementation
            $pdfPath = $this->generatePdfWithPuppeteerFromUrl($previewUrl, $tempFiles);
            
            Log::info('PDF generated from live preview', ['path' => $pdfPath]);
            return $pdfPath;
            
        } catch (Exception $e) {
            Log::error('Puppeteer PDF capture failed', ['error' => $e->getMessage()]);
            throw new Exception('Failed to capture live preview as PDF: ' . $e->getMessage());
        }
    }

    /**
     * Generate PDF using Puppeteer from a URL (for live preview capture)
     */
    private function generatePdfWithPuppeteerFromUrl(string $url, array &$tempFiles): string
    {
        try {
            // Enhanced Puppeteer script for URL capture
            $puppeteerScript = "
            const puppeteer = require('/var/www/html/node_modules/puppeteer');
            
            (async () => {
                let browser;
                try {
                    browser = await puppeteer.launch({
                        headless: true,
                        executablePath: '/root/.cache/puppeteer/chrome/linux-140.0.7339.82/chrome-linux64/chrome',
                        args: [
                            '--no-sandbox',
                            '--disable-setuid-sandbox',
                            '--disable-dev-shm-usage',
                            '--disable-accelerated-2d-canvas',
                            '--no-first-run',
                            '--no-zygote',
                            '--disable-gpu',
                            '--disable-web-security',
                            '--disable-features=VizDisplayCompositor'
                        ]
                    });
                    
                    const page = await browser.newPage();
                    
                    // Set viewport for consistent rendering
                    await page.setViewport({
                        width: 1200,
                        height: 800,
                        deviceScaleFactor: 2
                    });
                    
                    // Navigate to the preview URL
                    await page.goto('{$url}', {
                        waitUntil: 'networkidle0',
                        timeout: 30000
                    });
                    
                    // Wait for fonts and images to load
                    await page.evaluate(() => {
                        return new Promise((resolve) => {
                            if (document.fonts && document.fonts.ready) {
                                document.fonts.ready.then(resolve);
                            } else {
                                setTimeout(resolve, 1000);
                            }
                        });
                    });
                    
                    // Generate PDF with optimized settings for exact match
                    const pdfPath = '/var/www/html/storage/app/public/invoices/invoice_' + Date.now() + '.pdf';
                    
                    await page.pdf({
                        path: pdfPath,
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
                        width: '210mm',
                        height: '297mm'
                    });
                    
                    console.log('PDF generated successfully:', pdfPath);
                    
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
            $scriptFile = tempnam(sys_get_temp_dir(), 'puppeteer_url_script_') . '.js';
            $tempFiles[] = $scriptFile;
            file_put_contents($scriptFile, $puppeteerScript);

            $output = '';
            $returnCode = 0;
            exec("cd /var/www/html && node {$scriptFile} 2>&1", $output, $returnCode);

            if ($returnCode !== 0) {
                $errorOutput = implode("\n", $output);
                throw new Exception("Puppeteer URL capture failed: {$errorOutput}");
            }

            // Extract PDF path from output
            $pdfPath = null;
            foreach ($output as $line) {
                if (strpos($line, 'PDF generated successfully:') !== false) {
                    $pdfPath = trim(str_replace('PDF generated successfully:', '', $line));
                    break;
                }
            }

            if (!$pdfPath || !file_exists($pdfPath)) {
                throw new Exception("PDF file not found after generation");
            }

            // Convert absolute path to relative path for storage
            $relativePath = 'invoices/invoice_' . basename($pdfPath);
            
            Log::info('PDF generated from URL successfully', [
                'url' => $url,
                'pdf_path' => $relativePath
            ]);

            return $relativePath;

        } catch (Exception $e) {
            Log::error('Puppeteer URL PDF generation failed', [
                'url' => $url,
                'error' => $e->getMessage(),
                'output' => $output ?? 'No output'
            ]);
            throw new Exception('Failed to generate PDF from URL: ' . $e->getMessage());
        }
    }

    /**
     * Generate HTML that exactly matches the frontend live preview
     * This ensures PDF output matches the live preview exactly
     */
    private function generateHtmlFromLivePreview(array $invoiceData, array $companyData, array $customization, string $templateName): string
    {
        // Get text color based on background brightness (same logic as frontend)
        $getTextColorForBackground = function($backgroundColor, $isSecondary = false) {
            if (!$backgroundColor) return $isSecondary ? '#6B7280' : '#111827';
            
            $hex = str_replace('#', '', $backgroundColor);
            $r = hexdec(substr($hex, 0, 2));
            $g = hexdec(substr($hex, 2, 2));
            $b = hexdec(substr($hex, 4, 2));
            
            $brightness = ($r * 299 + $g * 587 + $b * 114) / 1000;
            
            if ($isSecondary) {
                return $brightness > 170 ? '#6B7280' : '#D1D5DB';
            }
            return $brightness > 170 ? '#111827' : '#FFFFFF';
        };

        $primaryColor = $customization['primary_color'] ?? '#96ff01';
        $headerBgColor = $customization['header_background_color'] ?? '#f3f4f6';
        $fontFamily = $customization['font_family'] ?? 'Inter, sans-serif';
        
        // Debug font family
        Log::info('🔤 Font Family Debug', [
            'customization_font_family' => $customization['font_family'] ?? 'not set',
            'final_font_family' => $fontFamily,
            'template_name' => $templateName
        ]);
        
        // Format company address (3-line format)
        $companyAddress = '';
        if ($customization['show_company_address'] !== false) {
            $addressParts = [];
            if (!empty($companyData['address_line1'])) {
                $line1 = $companyData['address_line1'];
                if (!empty($companyData['address_line2'])) {
                    $line1 .= ', ' . $companyData['address_line2'];
                }
                $addressParts[] = $line1;
            }
            if (!empty($companyData['city'])) {
                $cityLine = $companyData['city'];
                if (!empty($companyData['state'])) {
                    $cityLine .= ', ' . $companyData['state'];
                }
                if (!empty($companyData['postal_code'])) {
                    $cityLine .= ' ' . $companyData['postal_code'];
                }
                $addressParts[] = $cityLine;
            }
            if (!empty($companyData['country'])) {
                $addressParts[] = $companyData['country'];
            }
            $companyAddress = implode('<br>', $addressParts);
        }

        // Format customer address
        $customerAddress = '';
        if (!empty($invoiceData['customer_address'])) {
            $customerAddress .= $invoiceData['customer_address'] . '<br>';
        }
        if (!empty($invoiceData['customer_city'])) {
            $customerAddress .= $invoiceData['customer_city'];
            if (!empty($invoiceData['customer_state'])) {
                $customerAddress .= ', ' . $invoiceData['customer_state'];
            }
            if (!empty($invoiceData['customer_zip_code'])) {
                $customerAddress .= ' ' . $invoiceData['customer_zip_code'];
            }
            $customerAddress .= '<br>';
        }
        if (!empty($invoiceData['customer_country'])) {
            $customerAddress .= $invoiceData['customer_country'];
        }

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
        
        Log::info('Modern template logo processing', [
            'original_logo_url' => $companyData['logo_url'] ?? null,
            'processed_logo_url' => $logoUrl,
            'show_logo' => $showLogo
        ]);
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <!-- Include Tailwind CSS for exact frontend matching -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Load Google Fonts for font family support -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        /* Ensure print styles match screen styles exactly */
        @media print {
            body { 
                -webkit-print-color-adjust: exact; 
                color-adjust: exact; 
                print-color-adjust: exact;
            }
        }
        
        /* Explicit styles for total box to ensure PDF accuracy */
        .total-amount-box {
            background-color: #f3f4f6 !important;
            border-left: 4px solid ' . $primaryColor . ' !important;
            padding: 0.5rem 1rem !important;
            border-radius: 0.25rem !important;
            display: inline-block !important;
        }
    </style>
</head>
<body class="bg-white" style="font-family: ' . $fontFamily . ';">
    <div class="bg-white">
        <!-- Modern Header - Side by side layout -->
        <div class="p-8 border-l-4" style="background-color: ' . $headerBgColor . '; border-left-color: ' . $primaryColor . ';">
            <div class="flex justify-between items-start">
                <!-- Left: Company Info -->
                <div class="' . ($showLogo === false ? 'text-left' : 'flex-1') . '">
                    ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" class="h-16 w-auto mb-4">' : '') . '
                    <h1 class="text-xl font-bold mb-2" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                        ' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '
                    </h1>
                    ' . ($companyAddress ? '<div class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">' . $companyAddress . '</div>' : '') . '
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
        <div class="p-8">
            <!-- Bill To & Invoice Details - Side by side -->
            <div class="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <h3 class="text-lg font-bold text-gray-900 mb-4">Bill To</h3>
                    <div class="text-gray-700">
                        <div class="font-semibold">' . htmlspecialchars($invoiceData['customer_name'] ?? 'No client name') . '</div>
                        ' . ($invoiceData['customer_email'] ? '<div>' . htmlspecialchars($invoiceData['customer_email']) . '</div>' : '') . '
                        ' . ($customerAddress ? '<div class="mt-2">' . $customerAddress . '</div>' : '') . '
                    </div>
                </div>
                
                <div class="text-right">
                    <div class="space-y-2">
                        <div>
                            <span class="text-gray-600">Issue Date:</span>
                            <div class="font-semibold">' . htmlspecialchars($invoiceData['issue_date'] ?? '') . '</div>
                        </div>
                        <div>
                            <span class="text-gray-600">Due Date:</span>
                            <div class="font-semibold">' . htmlspecialchars($invoiceData['due_date'] ?? '') . '</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Items Table -->
            <div class="mb-8">
                <table class="w-full">
                    <thead>
                        <tr class="border-b-2 border-gray-200">
                            <th class="text-left py-3 font-semibold text-gray-900">Description</th>
                            <th class="text-right py-3 font-semibold text-gray-900 w-20">Qty</th>
                            <th class="text-right py-3 font-semibold text-gray-900 w-24">Rate</th>
                            <th class="text-right py-3 font-semibold text-gray-900 w-24">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ' . implode('', array_map(function($item) use ($formatCurrency) {
                            return '<tr class="border-b border-gray-100">
                                <td class="py-3">
                                    <div class="font-medium text-gray-900">' . htmlspecialchars($item['description'] ?? '') . '</div>
                                    ' . ($item['notes'] ? '<div class="text-sm text-gray-500 mt-1">' . htmlspecialchars($item['notes']) . '</div>' : '') . '
                                </td>
                                <td class="py-3 text-right text-gray-700">' . htmlspecialchars($item['quantity'] ?? 1) . '</td>
                                <td class="py-3 text-right text-gray-700">' . $formatCurrency($item['rate'] ?? 0) . '</td>
                                <td class="py-3 text-right font-semibold text-gray-900">' . $formatCurrency($item['amount'] ?? 0) . '</td>
                            </tr>';
                        }, $invoiceData['items'] ?? [])) . '
                    </tbody>
                </table>
            </div>

            <!-- Totals -->
            <div class="flex justify-end">
                <div class="w-64">
                    <div class="flex justify-between py-2">
                        <span class="text-gray-600">Subtotal:</span>
                        <span class="font-medium">' . $formatCurrency($subtotal) . '</span>
                    </div>
                    ' . ($taxRate > 0 ? '<div class="flex justify-between py-2">
                        <span class="text-gray-600">Tax (' . $taxRate . '%):</span>
                        <span class="font-medium">' . $formatCurrency($taxAmount) . '</span>
                    </div>' : '') . '
                    <div class="flex justify-between py-3 border-t-2 border-gray-200 bg-gray-100 border-l-4 pl-3" style="border-left-color: ' . $primaryColor . ';">
                        <span class="font-bold text-gray-900">Total:</span>
                        <span class="font-bold text-lg text-gray-900">' . $formatCurrency($total) . '</span>
                    </div>
                </div>
            </div>

            ' . ($invoiceData['notes'] ? '<div class="mt-8">
                <h3 class="text-lg font-bold text-gray-900 mb-3">Notes</h3>
                <div class="bg-gray-50 p-4 rounded-lg text-gray-700">
                    ' . nl2br(htmlspecialchars($invoiceData['notes'])) . '
                </div>
            </div>' : '') . '
        </div>
    </div>
</body>
</html>';
    }

    /**
     * Generate Classic template HTML that matches frontend exactly
     */
    private function generateClassicTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        $showLogo = $customization['show_logo'] ?? true;
        $logoUrl = $this->processLogoUrl($companyData['logo_url'] ?? null);
        
        Log::info('Classic template logo processing', [
            'original_logo_url' => $companyData['logo_url'] ?? null,
            'processed_logo_url' => $logoUrl,
            'show_logo' => $showLogo,
            'logo_url_type' => $logoUrl ? gettype($logoUrl) : 'null',
            'logo_url_length' => $logoUrl ? strlen($logoUrl) : 0
        ]);
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <!-- Include Tailwind CSS for exact frontend matching -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Load Google Fonts for font family support -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        /* Ensure print styles match screen styles exactly */
        @media print {
            body { 
                -webkit-print-color-adjust: exact; 
                color-adjust: exact; 
                print-color-adjust: exact;
            }
        }
        
        /* Explicit styles for total box to ensure PDF accuracy */
        .total-amount-box {
            background-color: #f3f4f6 !important;
            border-left: 4px solid ' . $primaryColor . ' !important;
            padding: 0.5rem 1rem !important;
            border-radius: 0.25rem !important;
            display: inline-block !important;
        }
    </style>
</head>
<body class="bg-white" style="font-family: ' . $fontFamily . ';">
    <div class="bg-white">
        <!-- Classic Header - Original layout -->
        <div class="p-6 border-b border-gray-200 border-l-4" style="background-color: ' . $headerBgColor . '; border-left-color: ' . $primaryColor . ';">
            <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
                <!-- Company Info -->
                <div class="flex items-start">
                    ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" class="h-16 w-auto object-contain">' : '<div class="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center"><div class="w-8 h-8 bg-gray-400 rounded"></div></div>') . '
                    <div class="ml-4">
                        <h1 class="text-xl font-bold" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                            ' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '
                        </h1>
                        ' . ($companyAddress ? '<div class="text-sm mt-1 whitespace-pre-line" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">' . $companyAddress . '</div>' : '') . '
                        ' . ($companyData['phone'] ? '<div class="text-sm mt-1" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">📞 ' . htmlspecialchars($companyData['phone']) . '</div>' : '') . '
                        ' . ($companyData['email'] ? '<div class="text-sm mt-1" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">✉️ ' . htmlspecialchars($companyData['email']) . '</div>' : '') . '
                    </div>
                </div>

                <!-- Invoice Details -->
                <div class="text-right lg:text-left">
                    <h2 class="text-2xl font-bold mb-4" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                        INVOICE
                    </h2>
                    <div class="space-y-2">
                        <div>
                            <span class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Invoice Number:
                            </span>
                            <div class="font-semibold" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                ' . htmlspecialchars($invoiceData['invoice_number'] ?? 'Draft') . '
                            </div>
                        </div>
                        <div>
                            <span class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Status:
                            </span>
                            <div>
                                <span class="inline-block px-3 py-1 rounded-full text-sm font-medium capitalize bg-green-100 text-green-800" style="font-family: ' . $fontFamily . ';">
                                    ' . htmlspecialchars($invoiceData['status'] ?? 'draft') . '
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Classic Content - Original layout continues -->
        <div class="p-4 border-b border-gray-200" style="font-family: ' . $fontFamily . ';">
            <!-- Headers Row -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-0">
                <div class="pl-2">
                    <h3 class="text-sm mb-0" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                        Bill To:
                    </h3>
                    <div class="text-gray-900 font-semibold text-sm mt-1" style="font-family: ' . $fontFamily . ';">
                        ' . htmlspecialchars($invoiceData['customer_name'] ?? 'No client name') . '
                    </div>
                    ' . ($invoiceData['customer_email'] ? '<div class="text-gray-600 text-xs mt-0.5" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['customer_email']) . '</div>' : '') . '
                    ' . ($invoiceData['customer_phone'] ? '<div class="text-gray-600 text-xs mt-0.5" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['customer_phone']) . '</div>' : '') . '
                    ' . ($customerAddress ? '<div class="flex items-start space-x-2 text-gray-600 text-xs mt-1">📍 <div class="whitespace-pre-line">' . $customerAddress . '</div></div>' : '') . '
                </div>
                
                <!-- Invoice Dates Content -->
                <div>
                    <div class="space-y-2">
                        <div>
                            <div class="font-semibold text-sm" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                📅 ' . htmlspecialchars($invoiceData['issue_date'] ?? '') . '
                            </div>
                        </div>
                        <div>
                            <label class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Due Date:
                            </label>
                            <div class="font-semibold text-sm" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                📅 ' . htmlspecialchars($invoiceData['due_date'] ?? '') . '
                            </div>
                        </div>
                        <div>
                            <label class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Payment Terms:
                            </label>
                            <div class="font-semibold text-sm" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                30 days
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Invoice Items -->
        <div class="p-4 border-b border-gray-200" style="font-family: ' . $fontFamily . ';">
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-gray-300">
                            <th class="text-left py-2 px-2 font-semibold text-gray-900 text-sm">Description</th>
                            <th class="text-right py-2 px-2 font-semibold text-gray-900 w-20 text-sm">Qty</th>
                            <th class="text-right py-2 px-2 font-semibold text-gray-900 w-24 text-sm">Rate</th>
                            <th class="text-right py-2 px-2 font-semibold text-gray-900 w-24 text-sm">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ' . implode('', array_map(function($item) use ($formatCurrency, $fontFamily) {
                            return '<tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                <td class="py-2 px-2">
                                    <div class="font-semibold text-gray-900 text-base" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['description'] ?? 'No description') . '</div>
                                    ' . ($item['notes'] ? '<div class="text-sm text-gray-500 mt-1 italic" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['notes']) . '</div>' : '') . '
                                </td>
                                <td class="py-2 px-2 text-right text-gray-700 text-base" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['quantity'] ?? 1) . '</td>
                                <td class="py-2 px-2 text-right text-gray-700 text-base" style="font-family: ' . $fontFamily . ';">' . $formatCurrency($item['rate'] ?? 0) . '</td>
                                <td class="py-2 px-2 text-right font-semibold text-gray-900 text-base" style="font-family: ' . $fontFamily . ';">' . $formatCurrency($item['amount'] ?? 0) . '</td>
                            </tr>';
                        }, $invoiceData['items'] ?? [])) . '
                    </tbody>
                </table>
            </div>
        </div>

            <div class="totals-section">
                <table class="totals-table">
                    <tr>
                        <td class="totals-row">
                            <span class="totals-label">Subtotal:</span>
                            <span class="totals-value">' . $formatCurrency($subtotal) . '</span>
                        </td>
                    </tr>
                    ' . ($taxRate > 0 ? '<tr>
                        <td class="totals-row">
                            <span class="totals-label">Tax (' . $taxRate . '%):</span>
                            <span class="totals-value">' . $formatCurrency($taxAmount) . '</span>
                        </td>
                    </tr>' : '') . '
                    <tr>
                        <td class="total-row">
                            <span class="totals-label">Total:</span>
                            <span class="totals-value">' . $formatCurrency($total) . '</span>
                        </td>
                    </tr>
                </table>
            </div>

            ' . ($invoiceData['notes'] ? '<div class="notes-section">
                <h3>Notes</h3>
                <div class="notes-content">' . nl2br(htmlspecialchars($invoiceData['notes'])) . '</div>
            </div>' : '') . '
        </div>
    </div>
</body>
</html>';
    }

    /**
     * Generate Minimal template HTML that matches frontend exactly
     */
    private function generateMinimalTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        $showLogo = $customization['show_logo'] ?? true;
        $logoUrl = $this->processLogoUrl($companyData['logo_url'] ?? null);
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <!-- Include Tailwind CSS for exact frontend matching -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Load Google Fonts for font family support -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: ' . $fontFamily . '; line-height: 1.5; color: #111827; background: white; }
        .invoice-container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .invoice-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; padding: 20px; background: ' . $headerBgColor . '; border-left: 4px solid ' . $primaryColor . '; }
        .company-info { flex: 1; }
        .company-name { font-size: 20px; font-weight: bold; color: ' . $getTextColorForBackground($headerBgColor) . '; margin-bottom: 8px; }
        .company-address { font-size: 14px; color: ' . $getTextColorForBackground($headerBgColor, true) . '; }
        .invoice-title-section { text-align: center; }
        .invoice-title { font-size: 28px; font-weight: bold; color: #111827; margin-bottom: 8px; letter-spacing: 2px; text-align: center; }
        .invoice-number { font-size: 16px; color: #6B7280; font-weight: 600; text-align: center; }
        .invoice-content { margin-bottom: 30px; }
        .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .bill-to-section { flex: 1; }
        .bill-to-section h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 16px; }
        .bill-to-section .client-name { font-weight: 600; font-size: 18px; color: #111827; margin-bottom: 8px; }
        .bill-to-section .client-email { font-size: 14px; color: #6B7280; margin-bottom: 8px; }
        .bill-to-section .client-address { font-size: 14px; color: #6B7280; }
        .invoice-meta { flex: 1; text-align: right; }
        .invoice-meta h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 16px; }
        .meta-row { display: flex; justify-content: flex-end; margin-bottom: 8px; }
        .meta-label { font-size: 14px; color: #6B7280; margin-right: 8px; }
        .meta-value { font-size: 14px; color: #111827; font-weight: 500; }
        .line-items { margin-bottom: 30px; }
        .line-items h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 16px; }
        .items-list { list-style: none; }
        .item-row { display: flex; justify-content: space-between; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        .item-description { flex: 1; }
        .item-description .item-name { font-weight: 600; color: #111827; font-size: 16px; }
        .item-description .item-notes { font-size: 14px; color: #6B7280; margin-top: 4px; font-style: italic; }
        .item-quantity { font-size: 14px; color: #6B7280; margin-right: 16px; }
        .item-total { font-weight: 600; color: #111827; font-size: 16px; }
        .totals-section { margin-top: 20px; }
        .totals-table { width: 100%; }
        .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
        .totals-label { color: #6B7280; }
        .totals-value { font-weight: 500; color: #111827; }
        .total-row { border-top: 2px solid #e5e7eb; margin-top: 8px; padding-top: 12px; background: #f3f4f6; border-left: 4px solid ' . $primaryColor . '; padding-left: 12px; }
        .total-row .totals-label { font-weight: bold; color: #111827; }
        .total-row .totals-value { font-weight: bold; font-size: 18px; color: #111827; }
        .notes-section { margin-top: 30px; }
        .notes-section h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 12px; }
        .notes-content { background: #f9fafb; padding: 16px; border-radius: 8px; color: #374151; }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="invoice-header">
            <div class="company-info">
                ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" style="max-height: 60px; margin-bottom: 16px;">' : '') . '
                <div class="company-name">' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '</div>
                <div class="company-address">' . $companyAddress . '</div>
            </div>
            <div class="invoice-title-section">
                <div class="invoice-title">Invoice</div>
                <div class="invoice-number">' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</div>
            </div>
        </div>

        <div class="invoice-content">
            <div class="invoice-details">
                <div class="bill-to-section">
                    <h3>Bill To</h3>
                    <div class="client-name">' . htmlspecialchars($invoiceData['customer_name'] ?? 'No client name') . '</div>
                    ' . ($invoiceData['customer_email'] ? '<div class="client-email">' . htmlspecialchars($invoiceData['customer_email']) . '</div>' : '') . '
                    ' . ($customerAddress ? '<div class="client-address">' . $customerAddress . '</div>' : '') . '
                </div>
                <div class="invoice-meta">
                    <h3>Invoice Details</h3>
                    <div class="meta-row">
                        <span class="meta-label">Issue Date:</span>
                        <span class="meta-value">' . htmlspecialchars($invoiceData['issue_date'] ?? '') . '</span>
                    </div>
                    <div class="meta-row">
                        <span class="meta-label">Due Date:</span>
                        <span class="meta-value">' . htmlspecialchars($invoiceData['due_date'] ?? '') . '</span>
                    </div>
                    <div class="meta-row">
                        <span class="meta-label">Status:</span>
                        <span class="meta-value">' . htmlspecialchars($invoiceData['status'] ?? 'Draft') . '</span>
                    </div>
                </div>
            </div>

            <div class="line-items">
                <h3>Items</h3>
                <ul class="items-list">
                    ' . implode('', array_map(function($item) use ($formatCurrency) {
                        return '<li class="item-row">
                            <div class="item-description">
                                <div class="item-name">' . htmlspecialchars($item['description'] ?? '') . '</div>
                                ' . ($item['notes'] ? '<div class="item-notes">' . htmlspecialchars($item['notes']) . '</div>' : '') . '
                            </div>
                            <div class="item-quantity">' . htmlspecialchars($item['quantity'] ?? 1) . ' × ' . $formatCurrency($item['rate'] ?? 0) . '</div>
                            <div class="item-total">' . $formatCurrency($item['amount'] ?? 0) . '</div>
                        </li>';
                    }, $invoiceData['items'] ?? [])) . '
                </ul>
            </div>

            <div class="totals-section">
                <table class="totals-table">
                    <tr>
                        <td class="totals-row">
                            <span class="totals-label">Subtotal:</span>
                            <span class="totals-value">' . $formatCurrency($subtotal) . '</span>
                        </td>
                    </tr>
                    ' . ($taxRate > 0 ? '<tr>
                        <td class="totals-row">
                            <span class="totals-label">Tax (' . $taxRate . '%):</span>
                            <span class="totals-value">' . $formatCurrency($taxAmount) . '</span>
                        </td>
                    </tr>' : '') . '
                    <tr>
                        <td class="total-row">
                            <span class="totals-label">Total:</span>
                            <span class="totals-value">' . $formatCurrency($total) . '</span>
                        </td>
                    </tr>
                </table>
            </div>

            ' . ($invoiceData['notes'] ? '<div class="notes-section">
                <h3>Notes</h3>
                <div class="notes-content">' . nl2br(htmlspecialchars($invoiceData['notes'])) . '</div>
            </div>' : '') . '
        </div>
    </div>
</body>
</html>';
    }

    /**
     * Generate Professional template HTML that matches frontend exactly
     */
    private function generateProfessionalTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        $showLogo = $customization['show_logo'] ?? true;
        $logoUrl = $this->processLogoUrl($companyData['logo_url'] ?? null);
        
        Log::info('Professional template logo processing', [
            'original_logo_url' => $companyData['logo_url'] ?? null,
            'processed_logo_url' => $logoUrl,
            'show_logo' => $showLogo
        ]);
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <!-- Include Tailwind CSS for exact frontend matching -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Load Google Fonts for font family support -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: ' . $fontFamily . '; line-height: 1.5; color: #111827; background: white; }
        .invoice-container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .invoice-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 35px; padding: 20px; background: ' . $headerBgColor . '; border-radius: 8px; border-left: 4px solid ' . $primaryColor . '; }
        .company-info { flex: 1; }
        .company-name { font-size: 20px; font-weight: bold; color: ' . $getTextColorForBackground($headerBgColor) . '; margin-bottom: 8px; }
        .company-address { font-size: 14px; color: ' . $getTextColorForBackground($headerBgColor, true) . '; }
        .invoice-title-section { text-align: center; }
        .invoice-title { font-size: 28px; font-weight: bold; color: ' . $primaryColor . '; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 2px; text-align: center; }
        .invoice-number { font-size: 16px; color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-weight: 600; text-align: center; }
        .invoice-content { margin-bottom: 35px; }
        .invoice-details { display: grid; grid-template-columns: 1fr auto; margin-bottom: 35px; gap: 40px; }
        .bill-to-section { background: #f8fafc; padding: 18px; border-radius: 6px; border: 1px solid #e2e8f0; }
        .bill-to-section h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 16px; }
        .bill-to-section .client-name { font-weight: 600; font-size: 18px; color: #111827; margin-bottom: 8px; }
        .bill-to-section .client-email { font-size: 14px; color: #6B7280; margin-bottom: 8px; }
        .bill-to-section .client-address { font-size: 14px; color: #6B7280; }
        .invoice-meta { background: #f8fafc; padding: 18px; border-radius: 6px; border: 1px solid #e2e8f0; }
        .invoice-meta h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 16px; }
        .meta-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .meta-label { font-size: 14px; color: #6B7280; }
        .meta-value { font-size: 14px; color: #111827; font-weight: 500; }
        .line-items { margin-bottom: 35px; }
        .line-items h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 16px; }
        .items-table { width: 100%; border-collapse: collapse; }
        .items-table th { background: #f1f5f9; padding: 12px; text-align: left; font-weight: 600; color: #475569; border-bottom: 2px solid #cbd5e1; font-size: 16px; }
        .items-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
        .item-description { font-weight: 600; color: #111827; font-size: 16px; }
        .item-notes { font-size: 14px; color: #6B7280; margin-top: 4px; font-style: italic; }
        .item-quantity, .item-rate { text-align: right; color: #475569; font-size: 16px; }
        .item-total { text-align: right; font-weight: 600; color: #111827; font-size: 16px; }
        .totals-section { margin-top: 20px; }
        .totals-table { width: 100%; }
        .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
        .totals-label { color: #6B7280; }
        .totals-value { font-weight: 500; color: #111827; }
        .total-row { border-top: 2px solid #e2e8f0; margin-top: 8px; padding-top: 12px; background: #f1f5f9; border-left: 4px solid ' . $primaryColor . '; padding-left: 12px; }
        .total-row .totals-label { font-weight: bold; color: #111827; }
        .total-row .totals-value { font-weight: bold; font-size: 18px; color: #111827; }
        .notes-section { margin-top: 35px; }
        .notes-section h3 { font-size: 18px; font-weight: bold; color: #111827; margin-bottom: 12px; }
        .notes-content { background: #f8fafc; padding: 16px; border-radius: 6px; color: #475569; }
    </style>
</head>
<body class="bg-white" style="font-family: ' . $fontFamily . ';">
    <div class="bg-white">
        <!-- Classic Header - Original layout -->
        <div class="p-6 border-b border-gray-200 border-l-4" style="background-color: ' . $headerBgColor . '; border-left-color: ' . $primaryColor . ';">
            <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
                <!-- Company Info -->
                <div class="flex items-start ' . ($showLogo === false ? 'items-center' : '') . '">
                    ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" class="h-16 w-auto object-contain">' : '') . '
                    ' . ($showLogo && !$logoUrl ? '<div class="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500 text-xs">No Logo</div>' : '') . '
                    
                    <div class="' . ($showLogo === false ? 'ml-0' : 'ml-4') . '">
                        <h1 class="text-xl font-bold ' . ($showLogo === false ? 'text-right lg:text-left' : '') . '" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                            ' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '
                        </h1>
                        ' . ($companyAddress ? '<div class="text-sm mt-1 whitespace-pre-line ' . ($showLogo === false ? 'text-right lg:text-left' : '') . '" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">' . $companyAddress . '</div>' : '') . '
                        ' . ($companyData['phone'] ? '<div class="text-sm mt-1 ' . ($showLogo === false ? 'text-right lg:text-left' : '') . '" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">' . htmlspecialchars($companyData['phone']) . '</div>' : '') . '
                        ' . ($companyData['email'] ? '<div class="text-sm mt-1 ' . ($showLogo === false ? 'text-right lg:text-left' : '') . '" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">' . htmlspecialchars($companyData['email']) . '</div>' : '') . '
                    </div>
                </div>

                <!-- Invoice Details -->
                <div class="text-right lg:text-left">
                    <h2 class="text-2xl font-bold mb-4" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                        INVOICE
                    </h2>
                    <div class="space-y-2">
                        <div>
                            <span class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Invoice Number:
                            </span>
                            <div class="font-semibold" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                ' . htmlspecialchars($invoiceData['invoice_number'] ?? 'Draft') . '
                            </div>
                        </div>
                        <div>
                            <span class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Status:
                            </span>
                            <div>
                                <span class="inline-block px-3 py-1 rounded-full text-sm font-medium capitalize bg-gray-200 text-gray-800" style="font-family: ' . $fontFamily . ';">
                                    ' . htmlspecialchars($invoiceData['status'] ?? 'Draft') . '
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Classic Content - Original layout continues -->
        <div class="p-4 border-b border-gray-200" style="font-family: ' . $fontFamily . ';">
            <!-- Headers Row -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-0">
                <div class="pl-2">
                    <h3 class="text-sm mb-0" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                        Bill To:
                    </h3>
                    <div class="text-gray-900 font-semibold text-sm mt-1" style="font-family: ' . $fontFamily . ';">
                        ' . htmlspecialchars($invoiceData['customer_name'] ?? 'No client name') . '
                    </div>
                    ' . ($invoiceData['customer_email'] ? '<div class="text-gray-600 text-xs mt-0.5" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['customer_email']) . '</div>' : '') . '
                    ' . ($invoiceData['customer_phone'] ? '<div class="text-gray-600 text-xs mt-0.5" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($invoiceData['customer_phone']) . '</div>' : '') . '
                    ' . ($customerAddress ? '<div class="flex items-start space-x-2 text-gray-600 text-xs mt-1">
                        <div class="whitespace-pre-line">' . $customerAddress . '</div>
                    </div>' : '') . '
                </div>

                <!-- Invoice Dates Content -->
                <div>
                    <div class="space-y-2">
                        <div>
                            <div class="font-semibold text-sm" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                ' . htmlspecialchars($invoiceData['issue_date'] ?? '') . '
                            </div>
                        </div>
                        <div>
                            <label class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Due Date:
                            </label>
                            <div class="font-semibold text-sm" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">
                                ' . htmlspecialchars($invoiceData['due_date'] ?? '') . '
                            </div>
                        </div>
                        <div>
                            <label class="text-sm" style="color: ' . $getTextColorForBackground($headerBgColor, true) . '; font-family: ' . $fontFamily . ';">
                                Payment Terms:
                            </label>
                            <div class="font-semibold text-sm" style="color: ' . $getTextColorForBackground($headerBgColor) . '; font-family: ' . $fontFamily . ';">30 days</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Invoice Items -->
        <div class="p-4 border-b border-gray-200" style="font-family: ' . $fontFamily . ';">
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="border-b border-gray-300">
                            <th class="text-left py-1 px-2 font-semibold text-gray-900 text-xs">Description</th>
                            <th class="text-right py-1 px-2 font-semibold text-gray-900 w-20 text-xs">Qty</th>
                            <th class="text-right py-1 px-2 font-semibold text-gray-900 w-24 text-xs">Rate</th>
                            <th class="text-right py-1 px-2 font-semibold text-gray-900 w-24 text-xs">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ' . implode('', array_map(function($item) use ($formatCurrency, $fontFamily) {
                            return '<tr class="border-b border-gray-100">
                                <td class="py-1 px-2">
                                    <div class="font-medium text-gray-900 text-xs" style="font-family: ' . $fontFamily . ';">
                                        ' . htmlspecialchars($item['description'] ?? 'No description') . '
                                    </div>
                                    ' . ($item['notes'] ? '<div class="text-xs text-gray-500 mt-1" style="font-style: italic; font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['notes']) . '</div>' : '') . '
                                </td>
                                <td class="py-1 px-2 text-right text-gray-700 text-xs" style="font-family: ' . $fontFamily . ';">' . htmlspecialchars($item['quantity'] ?? 1) . '</td>
                                <td class="py-1 px-2 text-right text-gray-700 text-xs" style="font-family: ' . $fontFamily . ';">' . $formatCurrency($item['rate'] ?? 0) . '</td>
                                <td class="py-1 px-2 text-right font-semibold text-gray-900 text-xs" style="font-family: ' . $fontFamily . ';">' . $formatCurrency($item['amount'] ?? 0) . '</td>
                            </tr>';
                        }, $invoiceData['items'] ?? [])) . '
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Totals -->
        <div class="p-4" style="font-family: ' . $fontFamily . ';">
            <div class="flex justify-end">
                <div class="w-80">
                    <div class="space-y-1">
                        <div class="flex justify-between py-1">
                            <span class="text-gray-600 text-sm">Subtotal:</span>
                            <span class="font-semibold text-gray-900 text-sm">' . $formatCurrency($subtotal) . '</span>
                        </div>
                        ' . ($taxRate > 0 ? '<div class="flex justify-between py-1">
                            <span class="text-gray-600 text-sm">Tax:</span>
                            <span class="font-semibold text-gray-900 text-sm">' . $formatCurrency($taxAmount) . '</span>
                        </div>' : '') . '
                        
                        <div class="flex justify-between py-3 border-t-2 border-gray-200">
                            <span class="text-xl font-bold text-gray-900" style="font-family: ' . $fontFamily . ';">Total:</span>
                            <div class="total-amount-box" style="background-color: #f3f4f6; border-left: 4px solid ' . $primaryColor . '; padding: 0.5rem 1rem; border-radius: 0.25rem; display: inline-block;">
                                <span class="text-2xl font-bold text-black" style="font-family: ' . $fontFamily . ';">
                                    ' . $formatCurrency($total) . '
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>';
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
                    
                    // Wait for fonts and styles to load
                    await page.evaluate(() => {
                        return new Promise((resolve) => {
                            if (document.fonts && document.fonts.ready) {
                                document.fonts.ready.then(resolve);
                            } else {
                                setTimeout(resolve, 2000);
                            }
                        });
                    });
                    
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
            $process->setTimeout(120); // 120 seconds timeout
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
        $templateDirs = ['modern', 'clean'];
        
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
     * Generate Clean Professional template HTML that matches frontend exactly
     */
    private function generateCleanProfessionalTemplateHtml(array $invoiceData, array $companyData, array $customization, string $primaryColor, string $headerBgColor, string $fontFamily, string $companyAddress, string $customerAddress, float $subtotal, float $taxRate, float $taxAmount, float $total, callable $formatCurrency, callable $getTextColorForBackground): string
    {
        $showLogo = $customization['show_logo'] ?? true;
        $logoUrl = $this->processLogoUrl($companyData['logo_url'] ?? null);
        
        return '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: ' . $fontFamily . '; line-height: 1.5; color: #111827; background: white; }
        .invoice-container { max-width: 800px; margin: 0 auto; }
        
        .company-header { border-bottom: 1px solid #E5E7EB; padding: 12px 32px; background: #F9FAFB; }
        .company-header .header-content { display: flex; justify-content: space-between; align-items: center; }
        .company-info { font-size: 14px; }
        .company-name { font-weight: 600; color: #111827; margin-bottom: 4px; }
        .company-address { color: #6B7280; }
        
        .main-content { padding: 32px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
        .logo { height: 64px; max-width: 200px; }
        .contact-info { text-align: right; font-size: 14px; color: #6B7280; }
        .contact-info div { display: flex; align-items: center; justify-content: flex-end; margin-bottom: 4px; }
        .contact-info svg { width: 16px; height: 16px; margin-right: 8px; }
        
        .invoice-details { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 48px; }
        .recipient-section h3 { font-size: 14px; font-weight: 600; color: #6B7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px; }
        .recipient-name { font-weight: 600; font-size: 18px; color: #111827; margin-bottom: 8px; }
        .recipient-address { font-size: 14px; color: #6B7280; line-height: 1.5; }
        .recipient-contact { margin-top: 12px; }
        .recipient-contact div { display: flex; align-items: center; margin-bottom: 4px; font-size: 14px; }
        .recipient-contact .icon { width: 16px; height: 16px; margin-right: 8px; color: #3B82F6; }
        .recipient-contact .text { color: #3B82F6; }
        
        .invoice-title-section { text-align: right; }
        .invoice-title { font-size: 48px; font-weight: 300; color: ' . $primaryColor . '; margin-bottom: 24px; }
        .invoice-meta div { margin-bottom: 12px; }
        .invoice-meta .label { font-size: 14px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.05em; }
        .invoice-meta .value { font-weight: 600; font-size: 18px; color: #111827; }
        
        .items-table { width: 100%; margin-bottom: 48px; border-collapse: collapse; }
        .items-table thead tr { border-bottom: 1px solid #E5E7EB; }
        .items-table th { padding: 16px 0; font-weight: 500; color: #6B7280; font-size: 16px; text-align: left; }
        .items-table th.center { text-align: center; }
        .items-table th.right { text-align: right; }
        .items-table tbody tr { border-bottom: 1px solid #F3F4F6; }
        .items-table td { padding: 16px 0; font-size: 16px; }
        .item-description { color: ' . $primaryColor . '; font-weight: 500; }
        .item-notes { font-size: 14px; color: #6B7280; margin-top: 4px; font-style: italic; }
        .item-quantity, .item-rate { text-align: center; color: #111827; }
        .item-amount { text-align: right; font-weight: 600; color: #111827; }
        
        .totals-section { display: flex; justify-content: flex-end; margin-bottom: 48px; }
        .totals-table { width: 320px; }
        .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 16px; }
        .totals-row .label { color: #6B7280; }
        .totals-row .value { color: #111827; }
        .total-row { border-top: 1px solid #E5E7EB; padding-top: 12px; margin-top: 12px; }
        .total-row .label { font-size: 20px; font-weight: 500; color: #111827; }
        .total-row .value { font-size: 20px; font-weight: 600; color: ' . $primaryColor . '; }
        
        .payment-section { border-top: 1px solid #E5E7EB; padding-top: 32px; margin-bottom: 32px; text-align: center; }
        .payment-text { font-size: 14px; color: #6B7280; margin-bottom: 24px; }
        .bank-details { display: flex; justify-content: center; gap: 32px; font-size: 14px; }
        .bank-detail .label { font-weight: 600; color: #374151; }
        .bank-detail .value { color: #111827; margin-top: 4px; }
        
        .notes-section { border-top: 1px solid #E5E7EB; padding-top: 32px; }
        .notes-section h3 { font-size: 18px; font-weight: 600; color: #111827; margin-bottom: 16px; }
        .notes-content { font-size: 14px; color: #6B7280; line-height: 1.6; }
        .notes-content p { margin-bottom: 16px; }
        .custom-note { margin-top: 16px; padding: 12px; background: #F9FAFB; border-radius: 6px; border-left: 4px solid ' . $primaryColor . '; }
        
        @media print {
            body { -webkit-print-color-adjust: exact; color-adjust: exact; print-color-adjust: exact; }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <!-- Company Header -->
        <div class="company-header">
            <div class="header-content">
                <div class="company-info">
                    <div class="company-name">' . htmlspecialchars($companyData['name'] ?? 'Your Company') . '</div>
                    ' . ($companyAddress ? '<div class="company-address">' . $companyAddress . '</div>' : '') . '
                </div>
                <div class="contact-info">
                    ' . ($companyData['email'] ? '<div>📧 ' . htmlspecialchars($companyData['email']) . '</div>' : '') . '
                    ' . ($companyData['phone'] ? '<div>📞 ' . htmlspecialchars($companyData['phone']) . '</div>' : '') . '
                    ' . ($companyData['website'] ? '<div><span style="color: ' . $primaryColor . ';">🌐</span> <span style="color: ' . $primaryColor . ';">' . htmlspecialchars($companyData['website']) . '</span></div>' : '') . '
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="main-content">
            <!-- Logo Section -->
            <div class="header">
                <div>
                    ' . ($showLogo && $logoUrl ? '<img src="' . $logoUrl . '" alt="Company Logo" class="logo">' : '') . '
                </div>
                <div></div>
            </div>

        <!-- Invoice Details -->
        <div class="invoice-details">
            <!-- Recipient -->
            <div class="recipient-section">
                <h3>Recipient</h3>
                <div class="recipient-name">' . htmlspecialchars($invoiceData['customer_name'] ?? 'No client name') . '</div>
                ' . ($customerAddress ? '<div class="recipient-address">' . $customerAddress . '</div>' : '') . '
                ' . ($invoiceData['customer_vat'] ? '<div class="recipient-address">VAT no.: ' . htmlspecialchars($invoiceData['customer_vat']) . '</div>' : '') . '
                <div class="recipient-contact">
                    ' . ($invoiceData['customer_email'] ? '<div><span class="icon" style="color: ' . $primaryColor . ';">📧</span><span class="text" style="color: ' . $primaryColor . ';">' . htmlspecialchars($invoiceData['customer_email']) . '</span></div>' : '') . '
                    ' . ($invoiceData['customer_phone'] ? '<div><span class="icon" style="color: ' . $primaryColor . ';">📞</span><span class="text" style="color: ' . $primaryColor . ';">' . htmlspecialchars($invoiceData['customer_phone']) . '</span></div>' : '') . '
                </div>
            </div>

            <!-- Invoice Title and Meta -->
            <div class="invoice-title-section">
                <h1 class="invoice-title">Invoice</h1>
                <div class="invoice-meta">
                    <div>
                        <div class="label">Invoice No.</div>
                        <div class="value">' . htmlspecialchars($invoiceData['invoice_number'] ?? '') . '</div>
                    </div>
                    <div>
                        <div class="label">Invoice Date</div>
                        <div class="value">' . htmlspecialchars($invoiceData['issue_date'] ?? '') . '</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Items Table -->
        <table class="items-table">
            <thead>
                <tr>
                    <th>Task description</th>
                    <th class="center">Hours</th>
                    <th class="center">Rate</th>
                    <th class="right">Amount</th>
                </tr>
            </thead>
            <tbody>
                ' . implode('', array_map(function($item) use ($formatCurrency, $fontFamily) {
                    return '<tr>
                        <td>
                            <div class="item-description">' . htmlspecialchars($item['description'] ?? 'No description') . '</div>
                            ' . ($item['notes'] ? '<div class="item-notes">' . htmlspecialchars($item['notes']) . '</div>' : '') . '
                        </td>
                        <td class="item-quantity">' . htmlspecialchars($item['quantity'] ?? 1) . '</td>
                        <td class="item-rate">' . $formatCurrency($item['rate'] ?? 0) . '</td>
                        <td class="item-amount">' . $formatCurrency($item['amount'] ?? 0) . '</td>
                    </tr>';
                }, $invoiceData['items'] ?? [])) . '
            </tbody>
        </table>

        <!-- Totals -->
        <div class="totals-section">
            <div class="totals-table">
                <div class="totals-row">
                    <span class="label">Subtotal</span>
                    <span class="value">' . $formatCurrency($subtotal) . '</span>
                </div>
                ' . ($taxRate > 0 ? '<div class="totals-row">
                    <span class="label">Discount 5%</span>
                    <span class="value">' . $formatCurrency($taxAmount) . '</span>
                </div>' : '') . '
                <div class="totals-row total-row">
                    <span class="label">Total</span>
                    <span class="value">' . $formatCurrency($total) . '</span>
                </div>
            </div>
        </div>

        <!-- Payment Instructions -->
        <div class="payment-section">
            <p class="payment-text">Transfer the amount to the business account below. Please include invoice number on your check.</p>
            <div class="bank-details">
                <div class="bank-detail">
                    <div class="label">BANK:</div>
                    <div class="value">FTSBUS21</div>
                </div>
                <div class="bank-detail">
                    <div class="label">IBAN:</div>
                    <div class="value">GB85-1232-4321-5645</div>
                </div>
            </div>
        </div>
        </div> <!-- Close main-content -->
    </div>
</body>
</html>';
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