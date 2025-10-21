<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Customer;
use App\Models\User;
use App\Models\LineItem;
use App\Services\PlaywrightPdfService;
use App\Services\EmailService;
use App\Services\TemplateService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class InvoiceController extends Controller
{
    protected $pdfService;
    protected $templateService;

    public function __construct(
        PlaywrightPdfService $pdfService,
        TemplateService $templateService
    ) {
        $this->pdfService = $pdfService;
        $this->templateService = $templateService;
    }

    /**
     * Display a listing of invoices.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $query = $user->invoices()->with(['customer', 'lineItems', 'template']);
        
        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        if ($request->has('customer_id')) {
            $query->where('customer_id', $request->customer_id);
        }
        
        if ($request->has('date_from')) {
            $query->where('issue_date', '>=', $request->date_from);
        }
        
        if ($request->has('date_to')) {
            $query->where('issue_date', '<=', $request->date_to);
        }
        
        // Apply search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%")
                  ->orWhereHas('customer', function ($customerQuery) use ($search) {
                      $customerQuery->where('company_name', 'like', "%{$search}%")
                                   ->orWhere('contact_person', 'like', "%{$search}%");
                  });
            });
        }
        
        // Apply sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);
        
        // Paginate results
        $perPage = $request->get('per_page', 15);
        $invoices = $query->paginate($perPage);
        
        return response()->json($invoices);
    }

    /**
     * Store a newly created invoice.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'customer_id' => 'required|exists:customers,id',
            'template_id' => 'required|exists:invoice_templates,id',
            'due_date' => 'required|date|after:today',
            'notes' => 'nullable|string',
            'terms' => 'nullable|string',
            'line_items' => 'required|array|min:1',
            'line_items.*.description' => 'required|string',
            'line_items.*.quantity' => 'required|numeric|min:0.01',
            'line_items.*.unit_price' => 'required|numeric|min:0',
            'line_items.*.tax_percentage' => 'nullable|numeric|min:0|max:100',
            'line_items.*.discount_percentage' => 'nullable|numeric|min:0|max:100',
            'subtotal' => 'required|numeric|min:0',
            'tax_amount' => 'required|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'customization_data' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();
        
        try {
            $user = $request->user();
            
            // Generate invoice number
            $invoiceNumber = $this->generateInvoiceNumber($user);
            
            // Create invoice
            $invoice = $user->invoices()->create([
                'customer_id' => $request->customer_id,
                'template_id' => $request->template_id,
                'invoice_number' => $invoiceNumber,
                'issue_date' => now(),
                'due_date' => $request->due_date,
                'reference_number' => $request->reference_number,
                'status' => 'draft',
                'payment_status' => 'pending',
                'currency' => $user->business_currency ?? 'USD',
                'subtotal' => $request->subtotal,
                'tax_amount' => $request->tax_amount,
                'total_amount' => $request->total_amount,
                'amount_due' => $request->total_amount,
                'notes' => $request->notes,
                'terms' => $request->terms,
                'customization_data' => $request->customization_data,
            ]);

            // Create line items
            foreach ($request->line_items as $itemData) {
                $lineItem = $invoice->lineItems()->create([
                    'description' => $itemData['description'],
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $itemData['unit_price'],
                    'tax_percentage' => $itemData['tax_percentage'] ?? 0,
                    'discount_percentage' => $itemData['discount_percentage'] ?? 0,
                    'item_code' => $itemData['item_code'] ?? null,
                    'unit' => $itemData['unit'] ?? null,
                    'notes' => $itemData['notes'] ?? null,
                ]);
                
                // Calculate totals
                $lineItem->calculateTotal();
                $lineItem->save();
            }

            DB::commit();

            return response()->json([
                'message' => 'Invoice created successfully',
                'invoice' => $invoice->load(['customer', 'lineItems', 'template'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'message' => 'Failed to create invoice',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified invoice.
     */
    public function show(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('view', $invoice);
        
        $invoice->load(['customer', 'lineItems', 'template', 'payments']);
        
        return response()->json($invoice);
    }

    /**
     * Update the specified invoice.
     */
    public function update(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('update', $invoice);
        
        $validator = Validator::make($request->all(), [
            'customer_id' => 'sometimes|exists:customers,id',
            'template_id' => 'sometimes|exists:invoice_templates,id',
            'due_date' => 'sometimes|date|after:today',
            'status' => ['sometimes', Rule::in(['draft', 'sent', 'paid', 'overdue', 'cancelled'])],
            'notes' => 'nullable|string',
            'terms' => 'nullable|string',
            'customization_data' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $invoice->update($request->only([
            'customer_id',
            'template_id',
            'due_date',
            'status',
            'notes',
            'terms',
            'customization_data',
        ]));

        return response()->json([
            'message' => 'Invoice updated successfully',
            'invoice' => $invoice->load(['customer', 'lineItems', 'template'])
        ]);
    }

    /**
     * Remove the specified invoice.
     */
    public function destroy(Invoice $invoice): JsonResponse
    {
        $this->authorize('delete', $invoice);
        
        $invoice->delete();
        
        return response()->json([
            'message' => 'Invoice deleted successfully'
        ]);
    }

    /**
     * Send invoice via email.
     */
    public function send(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('update', $invoice);
        
        return response()->json([
            'message' => 'Email sending has been disabled. Use PDF generation and share via client-side methods.',
            'pdf_url' => route('invoices.pdf', $invoice->id)
        ], 410);
    }

    /**
     * Duplicate an invoice.
     */
    public function duplicate(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('view', $invoice);
        
        DB::beginTransaction();
        
        try {
            $newInvoice = $invoice->replicate();
            $newInvoice->invoice_number = $this->generateInvoiceNumber($request->user());
            $newInvoice->issue_date = now();
            $newInvoice->status = 'draft';
            $newInvoice->payment_status = 'pending';
            $newInvoice->sent_at = null;
            $newInvoice->paid_at = null;
            $newInvoice->save();
            
            // Duplicate line items
            foreach ($invoice->lineItems as $lineItem) {
                $newLineItem = $lineItem->replicate();
                $newLineItem->invoice_id = $newInvoice->id;
                $newLineItem->save();
            }
            
            DB::commit();
            
            return response()->json([
                'message' => 'Invoice duplicated successfully',
                'invoice' => $newInvoice->load(['customer', 'lineItems', 'template'])
            ], 201);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'message' => 'Failed to duplicate invoice',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate PDF for invoice.
     */
    public function pdf(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('view', $invoice);
        
        try {
            // Prepare invoice data for PlaywrightPdfService
            $invoiceData = [
                'invoice_number' => $invoice->invoice_number,
                'issue_date' => $invoice->issue_date,
                'due_date' => $invoice->due_date,
                'status' => $invoice->status,
                'notes' => $invoice->notes,
                'tax_rate' => $invoice->tax_rate,
                'customer_name' => $invoice->customer->name ?? 'N/A',
                'customer_email' => $invoice->customer->email ?? 'N/A',
                'customer_phone' => $invoice->customer->phone ?? 'N/A',
                'customer_address' => $invoice->customer->address ?? 'N/A',
                'customer_city' => $invoice->customer->city ?? 'N/A',
                'customer_state' => $invoice->customer->state ?? 'N/A',
                'customer_zip_code' => $invoice->customer->zip_code ?? 'N/A',
                'customer_country' => $invoice->customer->country ?? 'N/A',
                'items' => $invoice->lineItems->map(function ($item) {
                    return [
                        'description' => $item->description,
                        'quantity' => $item->quantity,
                        'price' => $item->price,
                        'total' => $item->total
                    ];
                })->toArray()
            ];

            // Prepare company data (you may need to adjust this based on your company model)
            $companyData = [
                'name' => 'Your Company Name', // Replace with actual company data
                'email' => 'company@example.com',
                'phone' => '555-0123',
                'website' => 'www.example.com',
                'address_line1' => '123 Company Street',
                'city' => 'Company City',
                'state' => 'CS',
                'postal_code' => '12345',
                'country' => 'Company Country',
                'currency' => 'USD',
                'logo_url' => null
            ];

            // Get customization data
            $customization = $invoice->customization_data ?? [];

            // Generate PDF using PlaywrightPdfService
            $pdfPath = $this->pdfService->generateInvoicePdf($invoiceData, $companyData, $customization);
            
            return response()->json([
                'pdf_url' => url('storage/' . $pdfPath),
                'pdf_path' => $pdfPath
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to generate PDF',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Preview invoice.
     */
    public function preview(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('view', $invoice);
        
        try {
            $previewData = $this->templateService->generatePreview($invoice);
            
            return response()->json($previewData);
            
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to generate preview',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update invoice status.
     */
    public function updateStatus(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorize('update', $invoice);
        
        $validator = Validator::make($request->all(), [
            'status' => ['required', Rule::in(['draft', 'sent', 'paid', 'overdue', 'cancelled'])],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $invoice->update([
            'status' => $request->status,
            'paid_at' => $request->status === 'paid' ? now() : null,
        ]);

        return response()->json([
            'message' => 'Invoice status updated successfully',
            'invoice' => $invoice
        ]);
    }

    /**
     * Get overdue invoices.
     */
    public function overdue(Request $request): JsonResponse
    {
        $user = $request->user();
        $overdueInvoices = $user->invoices()
            ->overdue()
            ->with(['customer'])
            ->get();
            
        return response()->json($overdueInvoices);
    }

    /**
     * Get invoices due soon.
     */
    public function dueSoon(Request $request): JsonResponse
    {
        $user = $request->user();
        $dueSoonInvoices = $user->invoices()
            ->dueSoon()
            ->with(['customer'])
            ->get();
            
        return response()->json($dueSoonInvoices);
    }

    /**
     * Get invoice statistics.
     */
    public function statistics(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'total_invoices' => $user->invoices()->count(),
            'draft_invoices' => $user->invoices()->where('status', 'draft')->count(),
            'sent_invoices' => $user->invoices()->where('status', 'sent')->count(),
            'paid_invoices' => $user->invoices()->where('status', 'paid')->count(),
            'overdue_invoices' => $user->invoices()->overdue()->count(),
            'total_revenue' => $user->invoices()->where('status', 'paid')->sum('total_amount'),
            'pending_amount' => $user->invoices()->where('status', '!=', 'paid')->sum('amount_due'),
        ];
        
        return response()->json($stats);
    }

    /**
     * Generate unique invoice number.
     */
    private function generateInvoiceNumber(User $user): string
    {
        $prefix = $user->companyProfile?->invoice_settings['number_prefix'] ?? 'INV-';
        $lastInvoice = $user->invoices()
            ->where('invoice_number', 'like', $prefix . '%')
            ->orderBy('created_at', 'desc')
            ->first();
            
        if ($lastInvoice) {
            $lastNumber = (int) str_replace($prefix, '', $lastInvoice->invoice_number);
            $newNumber = $lastNumber + 1;
        } else {
            $newNumber = 1;
        }
        
        return $prefix . str_pad($newNumber, 4, '0', STR_PAD_LEFT);
    }
}
