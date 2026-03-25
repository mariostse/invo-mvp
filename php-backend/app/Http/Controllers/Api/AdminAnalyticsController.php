<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\UsageAnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAnalyticsController extends Controller
{
    public function __construct(private UsageAnalyticsService $analytics)
    {
    }

    public function summary(Request $request): JsonResponse
    {
        $days = (int) $request->query('days', 30);
        $days = max(1, min(365, $days));

        return response()->json($this->analytics->summary($days));
    }
}
