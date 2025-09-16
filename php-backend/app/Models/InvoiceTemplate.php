<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class InvoiceTemplate extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'user_id',
        'name',
        'description',
        'category',
        'html_template',
        'css_styles',
        'preview_image',
        'is_customizable',
        'is_default',
        'usage_count',
        'last_used',
        'template_data',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'is_customizable' => 'boolean',
        'is_default' => 'boolean',
        'usage_count' => 'integer',
        'last_used' => 'datetime',
        'template_data' => 'array',
    ];

    /**
     * Get the user that owns the template.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the invoices using this template.
     */
    public function invoices()
    {
        return $this->hasMany(Invoice::class, 'template_id');
    }

    /**
     * Scope a query to only include built-in templates.
     */
    public function scopeBuiltIn($query)
    {
        return $query->whereNull('user_id');
    }

    /**
     * Scope a query to only include custom templates.
     */
    public function scopeCustom($query)
    {
        return $query->whereNotNull('user_id');
    }

    /**
     * Scope a query to only include templates by category.
     */
    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Scope a query to only include customizable templates.
     */
    public function scopeCustomizable($query)
    {
        return $query->where('is_customizable', true);
    }

    /**
     * Increment the usage count.
     */
    public function incrementUsage()
    {
        $this->increment('usage_count');
        $this->update(['last_used' => now()]);
    }

    /**
     * Get the template's category display name.
     */
    public function getCategoryDisplayNameAttribute()
    {
        return ucfirst($this->category);
    }

    /**
     * Check if the template is built-in.
     */
    public function getIsBuiltInAttribute()
    {
        return is_null($this->user_id);
    }

    /**
     * Check if the template is custom.
     */
    public function getIsCustomAttribute()
    {
        return !is_null($this->user_id);
    }

    /**
     * Get the template's default customization data.
     */
    public function getDefaultCustomizationAttribute()
    {
        return $this->template_data['customization'] ?? [
            'colors' => [
                'primary' => '#2563eb',
                'secondary' => '#64748b',
                'accent' => '#f59e0b',
                'background' => '#ffffff',
            ],
            'typography' => [
                'fontFamily' => 'inter',
                'fontSize' => 'medium',
                'lineHeight' => 1.5,
            ],
            'layout' => [
                'spacing' => 'normal',
                'alignment' => 'left',
                'sections' => [],
            ],
        ];
    }
}
