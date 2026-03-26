<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PlaywrightPdfService;
use App\Services\UsageAnalyticsService;
use App\Services\VisitorGeoService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class PdfController extends Controller
{
    private $pdfService;

    public function __construct(
        PlaywrightPdfService $pdfService,
        private UsageAnalyticsService $usageAnalytics,
        private VisitorGeoService $visitorGeo
    ) {
        $this->pdfService = $pdfService;
    }

    private function recordPdfOutcome(Request $request, bool $success, ?string $error = null): void
    {
        $a = $request->input('analytics');
        if (! is_array($a)) {
            return;
        }
        $vid = $a['visitor_id'] ?? null;
        $sid = $a['session_id'] ?? null;
        if (! is_string($vid) || ! is_string($sid) || $vid === '' || $sid === '') {
            return;
        }
        $geo = $this->visitorGeo->lookup($this->visitorGeo->clientIp($request));
        $this->usageAnalytics->record(
            $vid,
            $sid,
            $success ? 'pdf_success' : 'pdf_failure',
            null,
            'server',
            null,
            $error ? ['message' => substr($error, 0, 500)] : null,
            $geo
        );
    }
    
    /**
     * Generate PDF for an invoice
     */
    public function generateInvoicePdf(Request $request): JsonResponse
    {
        try {
        $request->validate([
            'invoice_id' => 'required|integer|exists:invoices,id',
            'customization' => 'sometimes|array',
            'template' => 'sometimes|string|in:modern,clean',
            'analytics' => 'sometimes|array',
            'analytics.visitor_id' => 'sometimes|string|max:64',
            'analytics.session_id' => 'sometimes|string|max:64',
        ]);

        $invoiceId = $request->input('invoice_id');
        $customization = $request->input('customization', []);
        $template = $request->input('template', 'modern');
            
            // Get invoice data
            $invoice = \App\Models\Invoice::with(['customer', 'items'])->findOrFail($invoiceId);
            
            // Get company data
            $company = \App\Models\Company::first();
            if (!$company) {
                return response()->json(['error' => 'Company profile not found'], 404);
            }
            
            // Prepare invoice data
            $invoiceData = [
                'invoice_number' => $invoice->invoice_number,
                'issue_date' => $invoice->issue_date,
                'due_date' => $invoice->due_date,
                'status' => $invoice->status,
                'notes' => $invoice->notes,
                'tax_rate' => $invoice->tax_rate ?? 0,
                'customer_name' => $invoice->customer->name ?? '',
                'customer_email' => $invoice->customer->email ?? '',
                'customer_phone' => $invoice->customer->phone ?? '',
                'customer_address' => $invoice->customer->address ?? '',
                'customer_city' => $invoice->customer->city ?? '',
                'customer_state' => $invoice->customer->state ?? '',
                'customer_zip_code' => $invoice->customer->postal_code ?? '',
                'customer_country' => $invoice->customer->country ?? '',
                'items' => $invoice->items->map(function($item) {
                    return [
                        'description' => $item->description,
                        'quantity' => $item->quantity,
                        'price' => $item->unit_price,
                        'total' => $item->total
                    ];
                })->toArray()
            ];
            
            // Prepare company data
            $companyData = [
                'name' => $company->name,
                'email' => $company->email,
                'phone' => $company->phone,
                'website' => $company->website,
                'address_line1' => $company->address_line1,
                'address_line2' => $company->address_line2,
                'city' => $company->city,
                'state' => $company->state,
                'postal_code' => $company->postal_code,
                'country' => $company->country,
                'currency' => $company->currency,
                'logo_url' => $company->logo_url ? url($company->logo_url) : null
            ];
            
                // Generate PDF
                $pdfPath = $this->pdfService->generateInvoicePdf($invoiceData, $companyData, $customization, $template);
            
            // Return PDF URL
            $pdfUrl = Storage::url($pdfPath);
            
            $this->recordPdfOutcome($request, true);

            return response()->json([
                'success' => true,
                'pdf_url' => $pdfUrl,
                'pdf_path' => $pdfPath,
                'message' => 'PDF generated successfully'
            ]);
            
        } catch (\Exception $e) {
            Log::error('PDF generation failed: ' . $e->getMessage());
            $this->recordPdfOutcome($request, false, $e->getMessage());
            return response()->json([
                'error' => 'Failed to generate PDF: ' . $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Generate PDF from form data (for draft invoices)
     */
    public function generateDraftPdf(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'invoice_data' => 'required|array',
                'company_data' => 'required|array',
                'customization' => 'sometimes|array',
                'template' => 'sometimes|string|in:modern,clean',
                'analytics' => 'sometimes|array',
                'analytics.visitor_id' => 'sometimes|string|max:64',
                'analytics.session_id' => 'sometimes|string|max:64',
            ]);
            
            $invoiceData = $request->input('invoice_data');
            $companyData = $request->input('company_data');
            $customization = $request->input('customization', []);
            $template = $request->input('template', 'modern');
            
            // Generate PDF
            $pdfPath = $this->pdfService->generateInvoicePdf($invoiceData, $companyData, $customization, $template);
            
            // Return PDF URL
            $pdfUrl = Storage::url($pdfPath);
            
            $this->recordPdfOutcome($request, true);

            return response()->json([
                'success' => true,
                'pdf_url' => $pdfUrl,
                'pdf_path' => $pdfPath,
                'message' => 'PDF generated successfully'
            ]);
            
        } catch (\Exception $e) {
            Log::error('Draft PDF generation failed: ' . $e->getMessage());
            $this->recordPdfOutcome($request, false, $e->getMessage());
            return response()->json([
                'error' => 'Failed to generate PDF: ' . $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Download PDF file
     */
    public function downloadPdf(Request $request): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        try {
            $request->validate([
                'pdf_path' => 'required|string'
            ]);
            
            $pdfPath = $request->input('pdf_path');
            $fullPath = storage_path('app/public/' . $pdfPath);
            
            if (!file_exists($fullPath)) {
                return response()->json(['error' => 'PDF file not found'], 404);
            }
            
            return response()->download($fullPath, basename($pdfPath), [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="' . basename($pdfPath) . '"'
            ]);
            
        } catch (\Exception $e) {
            Log::error('PDF download failed: ' . $e->getMessage());
            return response()->json([
                'error' => 'Failed to download PDF: ' . $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Get PDF preview (return PDF as base64)
     */
    public function getPdfPreview(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'pdf_path' => 'required|string'
            ]);
            
            $pdfPath = $request->input('pdf_path');
            $fullPath = storage_path('app/public/' . $pdfPath);
            
            if (!file_exists($fullPath)) {
                return response()->json(['error' => 'PDF file not found'], 404);
            }
            
            $pdfContent = file_get_contents($fullPath);
            $base64Pdf = base64_encode($pdfContent);
            
            return response()->json([
                'success' => true,
                'pdf_base64' => $base64Pdf,
                'content_type' => 'application/pdf'
            ]);
            
        } catch (\Exception $e) {
            Log::error('PDF preview failed: ' . $e->getMessage());
            return response()->json([
                'error' => 'Failed to get PDF preview: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get PDF generation service health status
     */
    public function getHealthStatus(): JsonResponse
    {
        try {
            $healthStatus = $this->pdfService->getHealthStatus();

            return response()->json([
                'success' => true,
                'health_status' => $healthStatus,
                'timestamp' => now()->toISOString(),
                'message' => $healthStatus['overall_health'] ? 'Service is healthy' : 'Service has issues'
            ]);

        } catch (\Exception $e) {
            Log::error('Health check failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Health check failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cleanup browser instances (maintenance endpoint)
     */
    public function cleanupBrowserInstances(): JsonResponse
    {
        try {
            $this->pdfService->cleanupBrowserInstances();

            return response()->json([
                'success' => true,
                'message' => 'Browser instances cleaned up successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Browser cleanup failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Browser cleanup failed: ' . $e->getMessage()
            ], 500);
        }
    }

        /**
         * Get available PDF templates
         */
        public function getTemplates(): JsonResponse
        {
            try {
                $templates = $this->pdfService->getAvailableTemplates();

                return response()->json([
                    'success' => true,
                    'templates' => $templates,
                    'message' => 'Templates retrieved successfully'
                ]);

            } catch (\Exception $e) {
                Log::error('Failed to get templates: ' . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'error' => 'Failed to get templates: ' . $e->getMessage()
                ], 500);
            }
        }

        /**
         * Get template configuration
         */
        public function getTemplateConfig(Request $request): JsonResponse
        {
            try {
                $request->validate([
                    'template' => 'required|string|in:modern,clean'
                ]);

                $templateName = $request->input('template');
                $config = $this->pdfService->getTemplateConfig($templateName);

                if (!$config) {
                    return response()->json([
                        'success' => false,
                        'error' => 'Template not found'
                    ], 404);
                }

                return response()->json([
                    'success' => true,
                    'template' => $templateName,
                    'config' => $config,
                    'message' => 'Template configuration retrieved successfully'
                ]);

            } catch (\Exception $e) {
                Log::error('Failed to get template config: ' . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'error' => 'Failed to get template config: ' . $e->getMessage()
                ], 500);
            }
        }

        /**
         * Test PDF generation with sample data
         */
        public function testPdfGeneration(): JsonResponse
    {
        try {
            $sampleInvoiceData = [
                'invoice_number' => 'TEST-' . date('YmdHis'),
                'issue_date' => date('Y-m-d'),
                'due_date' => date('Y-m-d', strtotime('+30 days')),
                'status' => 'Draft',
                'notes' => 'This is a test invoice generated by the PDF service.',
                'tax_rate' => 10,
                'customer_name' => 'Test Customer',
                'customer_email' => 'test@example.com',
                'customer_phone' => '555-0123',
                'customer_address' => '123 Test Street',
                'customer_city' => 'Test City',
                'customer_state' => 'TS',
                'customer_zip_code' => '12345',
                'customer_country' => 'Test Country',
                'items' => [
                    [
                        'description' => 'Test Service',
                        'quantity' => 1,
                        'price' => 100.00,
                        'total' => 100.00
                    ]
                ]
            ];

            $sampleCompanyData = [
                'name' => 'Test Company',
                'email' => 'company@test.com',
                'phone' => '555-0123',
                'website' => 'www.test.com',
                'address_line1' => '456 Company Street',
                'city' => 'Company City',
                'state' => 'CS',
                'postal_code' => '67890',
                'country' => 'Company Country',
                'currency' => 'USD',
                'logo_url' => null
            ];

            $sampleCustomization = [
                'primary_color' => '#96ff01',
                'secondary_color' => '#2d5016',
                'font_family' => 'Arial, sans-serif',
                'header_background_color' => '#96ff01',
                'show_logo' => true,
                'show_tax_number' => false,
                'show_payment_terms' => false,
                'show_notes' => true,
                'show_item_codes' => false,
                'show_company_address' => true,
                'show_website' => true,
                'show_contact_info' => true
            ];

            $pdfPath = $this->pdfService->generateInvoicePdf(
                $sampleInvoiceData,
                $sampleCompanyData,
                $sampleCustomization
            );

            return response()->json([
                'success' => true,
                'pdf_url' => '/storage/' . $pdfPath,
                'pdf_path' => $pdfPath,
                'message' => 'Test PDF generated successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Test PDF generation failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Test PDF generation failed: ' . $e->getMessage()
            ], 500);
        }
    }
}
