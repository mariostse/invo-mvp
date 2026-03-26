<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\UsageAnalyticsService;
use App\Services\VisitorGeoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnalyticsIngestController extends Controller
{
    public function __construct(
        private UsageAnalyticsService $analytics,
        private VisitorGeoService $visitorGeo
    ) {
    }

    public function ingest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'visitor_id' => 'required|string|max:64',
            'session_id' => 'required|string|max:64',
            'events' => 'required|array|min:1|max:50',
            'events.*.type' => 'required|string|in:page_view,heartbeat,pdf_attempt',
            'events.*.path' => 'nullable|string|max:512',
            'events.*.duration_seconds' => 'nullable|integer|min:1|max:3600',
            'events.*.meta' => 'nullable|array',
        ]);

        $geo = $this->visitorGeo->lookup($this->visitorGeo->clientIp($request));

        foreach ($validated['events'] as $ev) {
            $this->analytics->record(
                $validated['visitor_id'],
                $validated['session_id'],
                $ev['type'],
                $ev['path'] ?? null,
                'client',
                $ev['duration_seconds'] ?? null,
                $ev['meta'] ?? null,
                $geo
            );
        }

        return response()->json(['ok' => true]);
    }
}
