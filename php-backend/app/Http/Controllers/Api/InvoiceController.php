<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function index(): JsonResponse
    {
        $invoices = Invoice::with('customer')->get();
        
        return response()->json([
            'data' => [
                  'invoices' => $invoices->map(function ($invoice) {
                      return [
                          'id' => $invoice->id,
                          'invoiceNumber' => $invoice->invoice_number,
                          'customer' => $invoice->customer ? [
                              'id' => $invoice->customer->id,
                              'name' => $invoice->customer->name,
                              'email' => $invoice->customer->email,
                          ] : null,
                          'issueDate' => $invoice->issue_date->toISOString(),
                          'dueDate' => $invoice->due_date->toISOString(),
                          'subtotal' => $invoice->subtotal,
                          'taxRate' => $invoice->tax_rate,
                          'taxAmount' => $invoice->tax_amount,
                          'total' => $invoice->total,
                          'status' => $invoice->status,
                          'notes' => $invoice->notes,
                          'createdAt' => $invoice->created_at->toISOString(),
                          'updatedAt' => $invoice->updated_at->toISOString(),
                      ];
                  }),
                'pagination' => [
                    'page' => 1,
                    'limit' => 10,
                    'totalItems' => $invoices->count(),
                    'totalPages' => 1
                ],
                'summary' => [
                    'totalInvoices' => $invoices->count(),
                    'totalAmount' => $invoices->sum('total'),
                    'pendingAmount' => $invoices->where('status', 'pending')->sum('total'),
                    'paidAmount' => $invoices->where('status', 'paid')->sum('total')
                ]
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'invoice_number' => 'required|string|max:255|unique:invoices',
            'issue_date' => 'required|date',
            'due_date' => 'required|date',
            'subtotal' => 'required|numeric|min:0',
            'tax_rate' => 'nullable|numeric|min:0|max:100',
            'tax_amount' => 'nullable|numeric|min:0',
            'total' => 'required|numeric|min:0',
            'status' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        // For now, set user_id to 1 since we don't have authentication
        $validated['user_id'] = 1;
        
        // Set default status to Draft if not provided
        if (!isset($validated['status']) || empty($validated['status'])) {
            $validated['status'] = 'Draft';
        }

        $invoice = Invoice::create($validated);

        return response()->json([
            'data' => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'customer_id' => $invoice->customer_id,
                'issue_date' => $invoice->issue_date->toISOString(),
                'due_date' => $invoice->due_date->toISOString(),
                'subtotal' => $invoice->subtotal,
                'tax_rate' => $invoice->tax_rate,
                'tax_amount' => $invoice->tax_amount,
                'total' => $invoice->total,
                'status' => $invoice->status,
                'notes' => $invoice->notes,
                'created_at' => $invoice->created_at->toISOString(),
                'updated_at' => $invoice->updated_at->toISOString(),
            ],
            'message' => 'Invoice created successfully'
        ], 201);
    }

    public function show(Invoice $invoice): JsonResponse
    {
        $invoice->load(['customer', 'items']);
        
        return response()->json([
            'data' => [
                'id' => $invoice->id,
                'invoiceNumber' => $invoice->invoice_number,
                'customer' => $invoice->customer ? [
                    'id' => $invoice->customer->id,
                    'name' => $invoice->customer->name,
                    'email' => $invoice->customer->email,
                ] : null,
                'issueDate' => $invoice->issue_date->toISOString(),
                'dueDate' => $invoice->due_date->toISOString(),
                'subtotal' => $invoice->subtotal,
                'taxRate' => $invoice->tax_rate,
                'taxAmount' => $invoice->tax_amount,
                'total' => $invoice->total,
                'status' => $invoice->status,
                'notes' => $invoice->notes,
                'lineItems' => $invoice->items->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'description' => $item->description,
                        'quantity' => $item->quantity,
                        'rate' => $item->unit_price,
                        'amount' => $item->total,
                    ];
                }),
                'createdAt' => $invoice->created_at->toISOString(),
                'updatedAt' => $invoice->updated_at->toISOString(),
            ]
        ]);
    }

    public function update(Request $request, Invoice $invoice): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'invoice_number' => 'required|string|max:255|unique:invoices,invoice_number,' . $invoice->id,
            'issue_date' => 'required|date',
            'due_date' => 'required|date',
            'subtotal' => 'required|numeric|min:0',
            'tax_rate' => 'nullable|numeric|min:0|max:100',
            'tax_amount' => 'nullable|numeric|min:0',
            'total' => 'required|numeric|min:0',
            'status' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $invoice->update($validated);

        return response()->json([
            'data' => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'customer_id' => $invoice->customer_id,
                'issue_date' => $invoice->issue_date->toISOString(),
                'due_date' => $invoice->due_date->toISOString(),
                'subtotal' => $invoice->subtotal,
                'tax_rate' => $invoice->tax_rate,
                'tax_amount' => $invoice->tax_amount,
                'total' => $invoice->total,
                'status' => $invoice->status,
                'notes' => $invoice->notes,
                'created_at' => $invoice->created_at->toISOString(),
                'updated_at' => $invoice->updated_at->toISOString(),
            ],
            'message' => 'Invoice updated successfully'
        ]);
    }

    public function destroy(Invoice $invoice): JsonResponse
    {
        $invoice->delete();

        return response()->json([
            'message' => 'Invoice deleted successfully'
        ]);
    }

    public function items(Invoice $invoice): JsonResponse
    {
        $items = $invoice->items;
        
        return response()->json([
            'data' => $items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'description' => $item->description,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'total' => $item->total,
                    'created_at' => $item->created_at->toISOString(),
                    'updated_at' => $item->updated_at->toISOString(),
                ];
            })
        ]);
    }

    public function storeItem(Request $request, Invoice $invoice): JsonResponse
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'quantity' => 'required|integer|min:1',
            'unit_price' => 'required|numeric|min:0',
            'total' => 'required|numeric|min:0',
        ]);

        $item = $invoice->items()->create($validated);

        return response()->json([
            'data' => [
                'id' => $item->id,
                'description' => $item->description,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'total' => $item->total,
                'created_at' => $item->created_at->toISOString(),
                'updated_at' => $item->updated_at->toISOString(),
            ],
            'message' => 'Invoice item created successfully'
        ], 201);
    }

    public function updateItem(Request $request, Invoice $invoice, $itemId): JsonResponse
    {
        $item = $invoice->items()->findOrFail($itemId);
        
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'quantity' => 'required|integer|min:1',
            'unit_price' => 'required|numeric|min:0',
            'total' => 'required|numeric|min:0',
        ]);

        $item->update($validated);

        return response()->json([
            'data' => [
                'id' => $item->id,
                'description' => $item->description,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'total' => $item->total,
                'created_at' => $item->created_at->toISOString(),
                'updated_at' => $item->updated_at->toISOString(),
            ],
            'message' => 'Invoice item updated successfully'
        ]);
    }

    public function destroyItem(Invoice $invoice, $itemId): JsonResponse
    {
        $item = $invoice->items()->findOrFail($itemId);
        $item->delete();

        return response()->json([
            'message' => 'Invoice item deleted successfully'
        ]);
    }

    public function generatePDF(Invoice $invoice): JsonResponse
    {
        $invoice->load(['customer', 'items']);
        
        // For now, return a simple JSON response indicating PDF generation
        // In a real implementation, you would generate an actual PDF here
        return response()->json([
            'message' => 'PDF generation will be implemented using the preview data. No backend customer creation required.',
            'invoice' => [
                'id' => $invoice->id,
                'invoiceNumber' => $invoice->invoice_number,
                'customer' => $invoice->customer ? [
                    'id' => $invoice->customer->id,
                    'name' => $invoice->customer->name,
                    'email' => $invoice->customer->email,
                ] : null,
                'issueDate' => $invoice->issue_date->toISOString(),
                'dueDate' => $invoice->due_date->toISOString(),
                'subtotal' => $invoice->subtotal,
                'taxRate' => $invoice->tax_rate,
                'taxAmount' => $invoice->tax_amount,
                'total' => $invoice->total,
                'status' => $invoice->status,
                'notes' => $invoice->notes,
                'lineItems' => $invoice->items->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'description' => $item->description,
                        'quantity' => $item->quantity,
                        'rate' => $item->unit_price,
                        'amount' => $item->total,
                    ];
                }),
            ]
        ]);
    }
}
