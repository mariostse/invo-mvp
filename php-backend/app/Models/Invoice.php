<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'user_id',
        'customer_id',
        'invoice_number',
        'issue_date',
        'due_date',
        'reference_number',
        'status',
        'payment_status',
        'currency',
        'subtotal',
        'tax_rate',
        'tax_amount',
        'discount_amount',
        'total_amount',
        'amount_paid',
        'amount_due',
        'notes',
        'terms',
        'template_id',
        'customization_data',
        'pdf_path',
        'sent_at',
        'paid_at',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'issue_date' => 'date',
        'due_date' => 'date',
        'sent_at' => 'datetime',
        'paid_at' => 'datetime',
        'subtotal' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'amount_paid' => 'decimal:2',
        'amount_due' => 'decimal:2',
        'customization_data' => 'array',
    ];

    /**
     * Get the user that owns the invoice.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the customer for the invoice.
     */
    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Get the line items for the invoice.
     */
    public function lineItems()
    {
        return $this->hasMany(LineItem::class);
    }

    /**
     * Get the template for the invoice.
     */
    public function template()
    {
        return $this->belongsTo(InvoiceTemplate::class, 'template_id');
    }

    /**
     * Get the payments for the invoice.
     */
    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Scope a query to only include invoices by status.
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope a query to only include overdue invoices.
     */
    public function scopeOverdue($query)
    {
        return $query->where('due_date', '<', now())
                    ->where('status', '!=', 'paid');
    }

    /**
     * Scope a query to only include invoices due soon.
     */
    public function scopeDueSoon($query, $days = 7)
    {
        return $query->whereBetween('due_date', [now(), now()->addDays($days)])
                    ->where('status', '!=', 'paid');
    }

    /**
     * Get the invoice's formatted total amount.
     */
    public function getFormattedTotalAttribute()
    {
        return number_format($this->total_amount, 2);
    }

    /**
     * Get the invoice's formatted due date.
     */
    public function getFormattedDueDateAttribute()
    {
        return $this->due_date->format('M d, Y');
    }

    /**
     * Get the invoice's formatted issue date.
     */
    public function getFormattedIssueDateAttribute()
    {
        return $this->issue_date->format('M d, Y');
    }

    /**
     * Check if the invoice is overdue.
     */
    public function getIsOverdueAttribute()
    {
        return $this->due_date < now() && $this->status !== 'paid';
    }

    /**
     * Check if the invoice is due soon.
     */
    public function getIsDueSoonAttribute()
    {
        return $this->due_date <= now()->addDays(7) && $this->status !== 'paid';
    }

    /**
     * Calculate the days until due.
     */
    public function getDaysUntilDueAttribute()
    {
        return now()->diffInDays($this->due_date, false);
    }
}
