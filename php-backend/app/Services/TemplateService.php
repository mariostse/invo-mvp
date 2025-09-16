<?php

namespace App\Services;

use App\Models\InvoiceTemplate;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class TemplateService
{
    /**
     * Get all available templates.
     */
    public function getAllTemplates(): array
    {
        $templates = InvoiceTemplate::with('user')
            ->orderBy('is_default', 'desc')
            ->orderBy('usage_count', 'desc')
            ->get();
            
        return $templates->map(function ($template) {
            return $this->formatTemplateData($template);
        })->toArray();
    }

    /**
     * Get user's custom templates.
     */
    public function getCustomTemplates(User $user): array
    {
        $templates = $user->invoiceTemplates()
            ->orderBy('created_at', 'desc')
            ->get();
            
        return $templates->map(function ($template) {
            return $this->formatTemplateData($template);
        })->toArray();
    }

    /**
     * Get template by ID.
     */
    public function getTemplateById(string $id): ?InvoiceTemplate
    {
        return InvoiceTemplate::find($id);
    }

    /**
     * Create custom template.
     */
    public function createCustomTemplate(User $user, array $data): InvoiceTemplate
    {
        $template = $user->invoiceTemplates()->create([
            'name' => $data['name'],
            'description' => $data['description'],
            'category' => $data['category'] ?? 'custom',
            'html_template' => $data['html_template'],
            'css_styles' => $data['css_styles'],
            'is_customizable' => $data['is_customizable'] ?? true,
            'is_default' => false,
            'template_data' => $data['template_data'] ?? [],
        ]);

        return $template;
    }

    /**
     * Update template.
     */
    public function updateTemplate(InvoiceTemplate $template, array $data): InvoiceTemplate
    {
        $template->update($data);
        return $template;
    }

    /**
     * Delete template.
     */
    public function deleteTemplate(InvoiceTemplate $template): bool
    {
        // Don't allow deletion of built-in templates
        if ($template->isBuiltIn) {
            return false;
        }

        return $template->delete();
    }

    /**
     * Set template as default.
     */
    public function setDefaultTemplate(User $user, InvoiceTemplate $template): bool
    {
        // Reset all user templates to non-default
        $user->invoiceTemplates()->update(['is_default' => false]);
        
        // Set selected template as default
        $template->update(['is_default' => true]);
        
        return true;
    }

    /**
     * Apply customization to template.
     */
    public function applyCustomization(InvoiceTemplate $template, array $customization): array
    {
        $htmlTemplate = $template->html_template;
        $cssStyles = $template->css_styles;
        
        // Apply color customization
        if (isset($customization['colors'])) {
            $colors = $customization['colors'];
            
            $htmlTemplate = str_replace('{{primaryColor}}', $colors['primary'] ?? '#2563eb', $htmlTemplate);
            $htmlTemplate = str_replace('{{secondaryColor}}', $colors['secondary'] ?? '#64748b', $htmlTemplate);
            $htmlTemplate = str_replace('{{accentColor}}', $colors['accent'] ?? '#f59e0b', $htmlTemplate);
            $htmlTemplate = str_replace('{{backgroundColor}}', $colors['background'] ?? '#ffffff', $htmlTemplate);
            
            $cssStyles = str_replace('{{primaryColor}}', $colors['primary'] ?? '#2563eb', $cssStyles);
            $cssStyles = str_replace('{{secondaryColor}}', $colors['secondary'] ?? '#64748b', $cssStyles);
            $cssStyles = str_replace('{{accentColor}}', $colors['accent'] ?? '#f59e0b', $cssStyles);
            $cssStyles = str_replace('{{backgroundColor}}', $colors['background'] ?? '#ffffff', $cssStyles);
        }
        
        // Apply typography customization
        if (isset($customization['typography'])) {
            $typography = $customization['typography'];
            
            $htmlTemplate = str_replace('{{fontFamily}}', $typography['fontFamily'] ?? 'Arial', $htmlTemplate);
            $cssStyles = str_replace('{{fontFamily}}', $typography['fontFamily'] ?? 'Arial', $cssStyles);
            $cssStyles = str_replace('{{fontSize}}', $typography['fontSize'] ?? '14px', $cssStyles);
        }
        
        return [
            'html' => $htmlTemplate,
            'css' => $cssStyles,
            'customization' => $customization,
        ];
    }

    /**
     * Generate template preview.
     */
    public function generatePreview(Invoice $invoice): array
    {
        $template = $invoice->template ?? $this->getDefaultTemplate();
        $customization = $invoice->customization_data ?? [];
        
        // Prepare template data
        $templateData = $this->prepareTemplateData($invoice, $template, $customization);
        
        // Apply customization
        $result = $this->applyCustomization($template, $customization);
        
        // Replace template variables
        foreach ($templateData as $key => $value) {
            if (is_string($value) || is_numeric($value)) {
                $result['html'] = str_replace('{{' . $key . '}}', $value, $result['html']);
            }
        }
        
        return [
            'html' => $result['html'],
            'css' => $result['css'],
            'template_data' => $templateData,
            'customization' => $customization,
        ];
    }

    /**
     * Copy template.
     */
    public function copyTemplate(InvoiceTemplate $template, User $user, string $newName = null): InvoiceTemplate
    {
        $newTemplate = $template->replicate();
        $newTemplate->user_id = $user->id;
        $newTemplate->name = $newName ?? $template->name . ' (Copy)';
        $newTemplate->is_default = false;
        $newTemplate->usage_count = 0;
        $newTemplate->last_used = null;
        $newTemplate->save();
        
        return $newTemplate;
    }

    /**
     * Increment template usage.
     */
    public function incrementTemplateUsage(InvoiceTemplate $template): void
    {
        $template->incrementUsage();
    }

    /**
     * Get template customization options.
     */
    public function getCustomizationOptions(string $templateId): array
    {
        $template = $this->getTemplateById($templateId);
        
        if (!$template) {
            return [];
        }
        
        return [
            'template_id' => $template->id,
            'is_customizable' => $template->is_customizable,
            'default_customization' => $template->default_customization,
            'available_colors' => $this->getAvailableColors(),
            'available_fonts' => $this->getAvailableFonts(),
            'available_layouts' => $this->getAvailableLayouts(),
        ];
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
     * Format template data for API response.
     */
    protected function formatTemplateData(InvoiceTemplate $template): array
    {
        return [
            'id' => $template->id,
            'name' => $template->name,
            'description' => $template->description,
            'category' => $template->category,
            'is_default' => $template->is_default,
            'is_customizable' => $template->is_customizable,
            'usage_count' => $template->usage_count,
            'last_used' => $template->last_used?->toISOString(),
            'created_at' => $template->created_at->toISOString(),
            'updated_at' => $template->updated_at->toISOString(),
            'author' => $template->user ? $template->user->full_name : 'System',
            'is_custom' => $template->isCustom,
            'is_built_in' => $template->isBuiltIn,
            'default_customization' => $template->default_customization,
        ];
    }

    /**
     * Get available color options.
     */
    protected function getAvailableColors(): array
    {
        return [
            ['name' => 'Blue Professional', 'primary' => '#2563eb', 'secondary' => '#64748b', 'accent' => '#f59e0b'],
            ['name' => 'Green Corporate', 'primary' => '#059669', 'secondary' => '#6b7280', 'accent' => '#dc2626'],
            ['name' => 'Purple Creative', 'primary' => '#7c3aed', 'secondary' => '#6b7280', 'accent' => '#f59e0b'],
            ['name' => 'Red Bold', 'primary' => '#dc2626', 'secondary' => '#6b7280', 'accent' => '#2563eb'],
            ['name' => 'Gray Minimal', 'primary' => '#374151', 'secondary' => '#9ca3af', 'accent' => '#3b82f6'],
            ['name' => 'Orange Warm', 'primary' => '#ea580c', 'secondary' => '#6b7280', 'accent' => '#2563eb'],
        ];
    }

    /**
     * Get available font options.
     */
    protected function getAvailableFonts(): array
    {
        return [
            ['value' => 'arial', 'label' => 'Arial', 'preview' => 'Arial - Clean and readable'],
            ['value' => 'helvetica', 'label' => 'Helvetica', 'preview' => 'Helvetica - Professional'],
            ['value' => 'times', 'label' => 'Times New Roman', 'preview' => 'Times New Roman - Traditional'],
            ['value' => 'courier', 'label' => 'Courier', 'preview' => 'Courier - Monospace'],
            ['value' => 'verdana', 'label' => 'Verdana', 'preview' => 'Verdana - Web safe'],
        ];
    }

    /**
     * Get available layout options.
     */
    protected function getAvailableLayouts(): array
    {
        return [
            ['value' => 'single-column', 'label' => 'Single Column', 'description' => 'Traditional single column layout'],
            ['value' => 'two-column', 'label' => 'Two Column', 'description' => 'Side-by-side layout'],
            ['value' => 'sidebar', 'label' => 'Sidebar', 'description' => 'Sidebar with main content'],
        ];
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
