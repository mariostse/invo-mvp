<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\InvoiceTemplate;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;

class PdfService
{
    protected $options;

    public function __construct()
    {
        $this->options = new Options();
        $this->options->set('defaultFont', 'Arial');
        $this->options->set('isRemoteEnabled', true);
        $this->options->set('isHtml5ParserEnabled', true);
        $this->options->set('isPhpEnabled', true);
    }

    /**
     * Generate PDF for an invoice.
     */
    public function generateInvoicePdf(Invoice $invoice): string
    {
        $template = $invoice->template ?? $this->getDefaultTemplate();
        $customization = $invoice->customization_data ?? [];
        
        // Prepare template data
        $templateData = $this->prepareTemplateData($invoice, $template, $customization);
        
        // Generate HTML content
        $html = $this->renderTemplate($template, $templateData);
        
        // Generate PDF
        $dompdf = new Dompdf($this->options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();
        
        // Save PDF to storage
        $filename = 'invoices/invoice_' . $invoice->id . '_' . time() . '.pdf';
        $pdfContent = $dompdf->output();
        
        Storage::disk('public')->put($filename, $pdfContent);
        
        // Update invoice with PDF path
        $invoice->update(['pdf_path' => $filename]);
        
        return $filename;
    }

    /**
     * Generate PDF preview.
     */
    public function generatePreview(array $templateData, array $customization = []): string
    {
        $template = $this->getDefaultTemplate();
        $html = $this->renderTemplate($template, $templateData);
        
        $dompdf = new Dompdf($this->options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();
        
        return $dompdf->output();
    }

    /**
     * Render template with data.
     */
    protected function renderTemplate(InvoiceTemplate $template, array $data): string
    {
        $htmlTemplate = $template->html_template;
        $cssStyles = $template->css_styles;
        
        // Apply customization
        if (isset($data['customization'])) {
            $htmlTemplate = $this->applyCustomization($htmlTemplate, $data['customization']);
            $cssStyles = $this->applyCustomization($cssStyles, $data['customization']);
        }
        
        // Replace template variables
        foreach ($data as $key => $value) {
            if (is_string($value) || is_numeric($value)) {
                $htmlTemplate = str_replace('{{' . $key . '}}', $value, $htmlTemplate);
                $cssStyles = str_replace('{{' . $key . '}}', $value, $cssStyles);
            }
        }
        
        // Combine HTML and CSS
        $fullHtml = '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice - ' . $data['invoice_number'] . '</title>
    <style>' . $cssStyles . '</style>
</head>
<body>
    ' . $htmlTemplate . '
</body>
</html>';
        
        return $fullHtml;
    }

    /**
     * Apply customization to template.
     */
    protected function applyCustomization(string $content, array $customization): string
    {
        // Apply color customization
        if (isset($customization['colors'])) {
            $colors = $customization['colors'];
            
            $content = str_replace('{{primaryColor}}', $colors['primary'] ?? '#2563eb', $content);
            $content = str_replace('{{secondaryColor}}', $colors['secondary'] ?? '#64748b', $content);
            $content = str_replace('{{accentColor}}', $colors['accent'] ?? '#f59e0b', $content);
            $content = str_replace('{{backgroundColor}}', $colors['background'] ?? '#ffffff', $content);
        }
        
        // Apply typography customization
        if (isset($customization['typography'])) {
            $typography = $customization['typography'];
            
            $content = str_replace('{{fontFamily}}', $typography['fontFamily'] ?? 'Arial', $content);
            $content = str_replace('{{fontSize}}', $typography['fontSize'] ?? '14px', $content);
        }
        
        return $content;
    }

    /**
     * Prepare template data from invoice.
     */
    protected function prepareTemplateData(Invoice $invoice, InvoiceTemplate $template, array $customization): array
    {
        $user = $invoice->user;
        $customer = $invoice->customer;
        $companyProfile = $user->companyProfile;
        
        return [
            'invoice_number' => $invoice->invoice_number,
            'issue_date' => $invoice->issue_date->format('M d, Y'),
            'due_date' => $invoice->due_date->format('M d, Y'),
            'reference_number' => $invoice->reference_number,
            'status' => $invoice->status,
            'currency' => $invoice->currency,
            'subtotal' => number_format($invoice->subtotal, 2),
            'tax_amount' => number_format($invoice->tax_amount, 2),
            'total_amount' => number_format($invoice->total_amount, 2),
            'notes' => $invoice->notes,
            'terms' => $invoice->terms,
            
            // Company information
            'company_name' => $companyProfile->company_name ?? $user->business_name,
            'company_email' => $companyProfile->email ?? $user->email,
            'company_phone' => $companyProfile->phone ?? $user->business_phone,
            'company_website' => $companyProfile->website ?? $user->business_website,
            'company_address' => $companyProfile->formatted_address ?? $user->formatted_business_address,
            'company_tax_number' => $companyProfile->tax_number ?? $user->business_tax_number,
            
            // Customer information
            'customer_name' => $customer->company_name,
            'customer_contact' => $customer->contact_person,
            'customer_email' => $customer->email,
            'customer_phone' => $customer->phone,
            'customer_address' => $customer->formatted_billing_address,
            'customer_tax_number' => $customer->tax_number,
            
            // Line items
            'line_items' => $invoice->lineItems->map(function ($item) {
                return [
                    'description' => $item->description,
                    'quantity' => number_format($item->quantity, 2),
                    'unit_price' => number_format($item->unit_price, 2),
                    'line_total' => number_format($item->line_total, 2),
                    'tax_percentage' => $item->tax_percentage,
                    'discount_percentage' => $item->discount_percentage,
                ];
            })->toArray(),
            
            // Customization
            'customization' => $customization,
            
            // Template specific data
            'template_id' => $template->id,
            'template_name' => $template->name,
        ];
    }

    /**
     * Get default template.
     */
    protected function getDefaultTemplate(): InvoiceTemplate
    {
        return InvoiceTemplate::where('is_default', true)->first() 
            ?? InvoiceTemplate::first() 
            ?? $this->createDefaultTemplate();
    }

    /**
     * Create default template if none exists.
     */
    protected function createDefaultTemplate(): InvoiceTemplate
    {
        return InvoiceTemplate::create([
            'name' => 'Modern Professional',
            'description' => 'Clean, contemporary design with bold typography',
            'category' => 'modern',
            'is_default' => true,
            'is_customizable' => true,
            'html_template' => $this->getDefaultHtmlTemplate(),
            'css_styles' => $this->getDefaultCssStyles(),
            'template_data' => [
                'customization' => [
                    'colors' => [
                        'primary' => '#2563eb',
                        'secondary' => '#64748b',
                        'accent' => '#f59e0b',
                        'background' => '#ffffff',
                    ],
                    'typography' => [
                        'fontFamily' => 'Arial',
                        'fontSize' => '14px',
                    ],
                ],
            ],
        ]);
    }

    /**
     * Get default HTML template.
     */
    protected function getDefaultHtmlTemplate(): string
    {
        return '
<div class="invoice-container">
    <div class="header">
        <div class="company-info">
            <h1 class="company-name">{{company_name}}</h1>
            <div class="company-details">
                <p>{{company_address}}</p>
                <p>Email: {{company_email}} | Phone: {{company_phone}}</p>
            </div>
        </div>
        <div class="invoice-info">
            <h2 class="invoice-title">INVOICE</h2>
            <div class="invoice-details">
                <p><strong>Invoice #:</strong> {{invoice_number}}</p>
                <p><strong>Date:</strong> {{issue_date}}</p>
                <p><strong>Due Date:</strong> {{due_date}}</p>
            </div>
        </div>
    </div>
    
    <div class="customer-section">
        <h3>Bill To:</h3>
        <div class="customer-info">
            <p><strong>{{customer_name}}</strong></p>
            <p>{{customer_address}}</p>
            <p>Email: {{customer_email}}</p>
        </div>
    </div>
    
    <div class="line-items-section">
        <table class="line-items-table">
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                @foreach($line_items as $item)
                <tr>
                    <td>{{$item.description}}</td>
                    <td>{{$item.quantity}}</td>
                    <td>${{$item.unit_price}}</td>
                    <td>${{$item.line_total}}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    
    <div class="totals-section">
        <div class="totals-table">
            <div class="total-row">
                <span>Subtotal:</span>
                <span>${{subtotal}}</span>
            </div>
            <div class="total-row">
                <span>Tax:</span>
                <span>${{tax_amount}}</span>
            </div>
            <div class="total-row total-final">
                <span><strong>Total:</strong></span>
                <span><strong>${{total_amount}}</strong></span>
            </div>
        </div>
    </div>
    
    @if($notes)
    <div class="notes-section">
        <h3>Notes:</h3>
        <p>{{notes}}</p>
    </div>
    @endif
    
    @if($terms)
    <div class="terms-section">
        <h3>Terms & Conditions:</h3>
        <p>{{terms}}</p>
    </div>
    @endif
</div>';
    }

    /**
     * Get default CSS styles.
     */
    protected function getDefaultCssStyles(): string
    {
        return '
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: {{fontFamily}}, Arial, sans-serif;
    font-size: {{fontSize}};
    line-height: 1.6;
    color: #333;
    background-color: {{backgroundColor}};
}

.invoice-container {
    max-width: 800px;
    margin: 0 auto;
    padding: 40px 20px;
    background: white;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    border-radius: 16px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 60px;
    padding-bottom: 40px;
    border-bottom: 2px solid #e5e7eb;
}

.company-name {
    font-size: 2rem;
    font-weight: bold;
    color: {{primaryColor}};
    margin-bottom: 10px;
}

.company-details p {
    color: {{secondaryColor}};
    margin-bottom: 5px;
}

.invoice-title {
    font-size: 3rem;
    font-weight: bold;
    color: {{primaryColor}};
    margin-bottom: 20px;
}

.invoice-details p {
    margin-bottom: 5px;
    color: {{secondaryColor}};
}

.customer-section {
    margin-bottom: 40px;
}

.customer-section h3 {
    color: {{primaryColor}};
    margin-bottom: 15px;
    font-size: 1.2rem;
}

.customer-info p {
    margin-bottom: 5px;
}

.line-items-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 30px;
}

.line-items-table th,
.line-items-table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
}

.line-items-table th {
    background-color: {{primaryColor}};
    color: white;
    font-weight: bold;
}

.line-items-table tr:nth-child(even) {
    background-color: #f9fafb;
}

.totals-section {
    margin-bottom: 30px;
}

.totals-table {
    max-width: 300px;
    margin-left: auto;
}

.total-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #e5e7eb;
}

.total-final {
    font-size: 1.2rem;
    font-weight: bold;
    color: {{primaryColor}};
    border-top: 2px solid {{primaryColor}};
    margin-top: 10px;
    padding-top: 15px;
}

.notes-section,
.terms-section {
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #e5e7eb;
}

.notes-section h3,
.terms-section h3 {
    color: {{primaryColor}};
    margin-bottom: 10px;
}

@media print {
    .invoice-container {
        box-shadow: none;
        border-radius: 0;
        padding: 0;
    }
}';
    }
}
