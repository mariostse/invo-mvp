<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class LineItem extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'invoice_id',
        'description',
        'quantity',
        'unit_price',
        'discount_percentage',
        'discount_amount',
        'tax_percentage',
        'tax_amount',
        'line_total',
        'notes',
        'item_code',
        'unit',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'quantity' => 'decimal:2',
        'unit_price' => 'decimal:2',
        'discount_percentage' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'tax_percentage' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'line_total' => 'decimal:2',
    ];

    /**
     * Get the invoice that owns the line item.
     */
    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    /**
     * Calculate the line total before tax.
     */
    public function calculateSubtotal()
    {
        $subtotal = $this->quantity * $this->unit_price;
        
        if ($this->discount_percentage > 0) {
            $discount = $subtotal * ($this->discount_percentage / 100);
            $subtotal -= $discount;
            $this->discount_amount = $discount;
        }
        
        return $subtotal;
    }

    /**
     * Calculate the tax amount.
     */
    public function calculateTax()
    {
        $subtotal = $this->calculateSubtotal();
        $tax = $subtotal * ($this->tax_percentage / 100);
        $this->tax_amount = $tax;
        return $tax;
    }

    /**
     * Calculate the total line amount.
     */
    public function calculateTotal()
    {
        $subtotal = $this->calculateSubtotal();
        $tax = $this->calculateTax();
        $total = $subtotal + $tax;
        $this->line_total = $total;
        return $total;
    }

    /**
     * Get the formatted unit price.
     */
    public function getFormattedUnitPriceAttribute()
    {
        return number_format($this->unit_price, 2);
    }

    /**
     * Get the formatted line total.
     */
    public function getFormattedLineTotalAttribute()
    {
        return number_format($this->line_total, 2);
    }

    /**
     * Get the formatted quantity.
     */
    public function getFormattedQuantityAttribute()
    {
        return number_format($this->quantity, 2);
    }
}
