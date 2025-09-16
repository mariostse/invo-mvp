<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class CompanyProfile extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'user_id',
        'company_name',
        'email',
        'phone',
        'website',
        'address_line1',
        'address_line2',
        'city',
        'state',
        'postal_code',
        'country',
        'tax_number',
        'registration_number',
        'logo_path',
        'brand_colors',
        'invoice_settings',
        'email_settings',
        'payment_settings',
        'default_template_id',
        'currency',
        'timezone',
        'language',
        'date_format',
        'number_format',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'brand_colors' => 'array',
        'invoice_settings' => 'array',
        'email_settings' => 'array',
        'payment_settings' => 'array',
    ];

    /**
     * Get the user that owns the company profile.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the default template for the company.
     */
    public function defaultTemplate()
    {
        return $this->belongsTo(InvoiceTemplate::class, 'default_template_id');
    }

    /**
     * Get the company's formatted address.
     */
    public function getFormattedAddressAttribute()
    {
        $address = $this->address_line1;
        
        if ($this->address_line2) {
            $address .= "\n" . $this->address_line2;
        }
        
        $address .= "\n" . $this->city . ', ' . $this->state . ' ' . $this->postal_code;
        
        if ($this->country) {
            $address .= "\n" . $this->country;
        }
        
        return $address;
    }

    /**
     * Get the company's primary brand color.
     */
    public function getPrimaryColorAttribute()
    {
        return $this->brand_colors['primary'] ?? '#2563eb';
    }

    /**
     * Get the company's secondary brand color.
     */
    public function getSecondaryColorAttribute()
    {
        return $this->brand_colors['secondary'] ?? '#64748b';
    }

    /**
     * Get the company's accent brand color.
     */
    public function getAccentColorAttribute()
    {
        return $this->brand_colors['accent'] ?? '#f59e0b';
    }

    /**
     * Get the company's background color.
     */
    public function getBackgroundColorAttribute()
    {
        return $this->brand_colors['background'] ?? '#ffffff';
    }

    /**
     * Get the company's invoice settings.
     */
    public function getInvoiceSettingsAttribute()
    {
        return $this->invoice_settings ?? [
            'number_prefix' => 'INV-',
            'number_format' => 'YYYY-NNNN',
            'due_days' => 30,
            'tax_rate' => 0,
            'currency_symbol' => '$',
            'show_tax_breakdown' => true,
            'show_payment_terms' => true,
            'show_notes' => true,
        ];
    }

    /**
     * Get the company's email settings.
     */
    public function getEmailSettingsAttribute()
    {
        return $this->email_settings ?? [
            'from_name' => $this->company_name,
            'from_email' => $this->email,
            'reply_to' => $this->email,
            'subject_prefix' => '',
            'include_pdf' => true,
            'include_payment_link' => true,
        ];
    }

    /**
     * Get the company's payment settings.
     */
    public function getPaymentSettingsAttribute()
    {
        return $this->payment_settings ?? [
            'stripe_enabled' => false,
            'paypal_enabled' => false,
            'bank_transfer_enabled' => true,
            'check_enabled' => true,
            'cash_enabled' => true,
            'default_payment_method' => 'bank_transfer',
        ];
    }
}
