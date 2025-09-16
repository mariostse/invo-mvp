<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Customer extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'user_id',
        'company_name',
        'contact_person',
        'email',
        'phone',
        'website',
        'tax_number',
        'billing_address_line1',
        'billing_address_line2',
        'billing_city',
        'billing_state',
        'billing_postal_code',
        'billing_country',
        'shipping_address_line1',
        'shipping_address_line2',
        'shipping_city',
        'shipping_state',
        'shipping_postal_code',
        'shipping_country',
        'payment_terms',
        'credit_limit',
        'currency',
        'notes',
        'status',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'credit_limit' => 'decimal:2',
        'payment_terms' => 'integer',
    ];

    /**
     * Get the user that owns the customer.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the invoices for the customer.
     */
    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * Get the customer's billing address as a formatted string.
     */
    public function getFormattedBillingAddressAttribute()
    {
        $address = $this->billing_address_line1;
        
        if ($this->billing_address_line2) {
            $address .= "\n" . $this->billing_address_line2;
        }
        
        $address .= "\n" . $this->billing_city . ', ' . $this->billing_state . ' ' . $this->billing_postal_code;
        
        if ($this->billing_country) {
            $address .= "\n" . $this->billing_country;
        }
        
        return $address;
    }

    /**
     * Get the customer's shipping address as a formatted string.
     */
    public function getFormattedShippingAddressAttribute()
    {
        if (!$this->shipping_address_line1) {
            return $this->formatted_billing_address;
        }

        $address = $this->shipping_address_line1;
        
        if ($this->shipping_address_line2) {
            $address .= "\n" . $this->shipping_address_line2;
        }
        
        $address .= "\n" . $this->shipping_city . ', ' . $this->shipping_state . ' ' . $this->shipping_postal_code;
        
        if ($this->shipping_country) {
            $address .= "\n" . $this->shipping_country;
        }
        
        return $address;
    }

    /**
     * Scope a query to only include active customers.
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope a query to only include customers with outstanding balances.
     */
    public function scopeWithOutstandingBalance($query)
    {
        return $query->whereHas('invoices', function ($q) {
            $q->where('status', '!=', 'paid');
        });
    }
}
