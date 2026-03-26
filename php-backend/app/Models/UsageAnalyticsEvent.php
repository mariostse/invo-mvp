<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UsageAnalyticsEvent extends Model
{
    public $timestamps = false;

    protected $table = 'usage_analytics_events';

    protected $fillable = [
        'visitor_id',
        'session_id',
        'event_type',
        'path',
        'source',
        'country_code',
        'country_name',
        'region',
        'duration_seconds',
        'meta',
        'created_at',
    ];

    protected $casts = [
        'meta' => 'array',
        'created_at' => 'datetime',
    ];
}
