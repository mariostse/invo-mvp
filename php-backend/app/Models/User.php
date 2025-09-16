<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'email',
        'password',
        'first_name',
        'last_name',
        'business_name',
        'business_phone',
        'business_website',
        'business_tax_number',
        'business_address_line1',
        'business_address_line2',
        'business_city',
        'business_state',
        'business_postal_code',
        'business_country',
        'business_currency',
        'business_payment_terms',
        'business_timezone',
        'business_language',
        'account_status',
        'role',
        'last_login',
        'email_verified_at',
    ];

    /**
    . The attributes that should be hidden for serialization.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login' => 'datetime',
        'password' => 'hashed',
    ];

    /**
     * Get the customers for the user.
     */
    public function customers()
    {
        return $this->hasMany(Customer::class);
    }

    /**
     * Get the invoices for the user.
     */
    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * Get the company profile for the user.
     */
    public function companyProfile()
    {
        return $this->hasOne(CompanyProfile::class);
    }

    /**
     * Get the invoice templates for the user.
     */
    public function invoiceTemplates()
    {
        return $this->hasMany(InvoiceTemplate::class);
    }

    /**
     * Get the user's full name.
     */
    public function getFullNameAttribute()
    {
        return $this->first_name . ' ' . $this->last_name;
    }

    /**
     * Get the user's business address as a formatted string.
     */
    public function getFormattedBusinessAddressAttribute()
    {
        $address = $this->business_address_line1;
        
        if ($this->business_address_line2) {
            $address .= "\n" . $this->business_address_line2;
        }
        
        $address .= "\n" . $this->business_city . ', ' . $this->business_state . ' ' . $this->business_postal_code;
        
        if ($this->business_country) {
            $address .= "\n" . $this->business_country;
        }
        
        return $address;
    }

    /**
     * Scope a query to only include active users.
     */
    public function scopeActive($query)
    {
        return $query->where('account_status', 'active');
    }

    /**
     * Scope a query to only include admin users.
     */
    public function scopeAdmins($query)
    {
        return $query->where('role', 'admin');
    }
}
