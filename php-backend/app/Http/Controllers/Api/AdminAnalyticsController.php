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
        $from = $request->query('from');
        $to = $request->query('to');

        if (is_string($from) && $from !== '' && is_string($to) && $to !== '') {
            return response()->json($this->analytics->summary(null, $from, $to, null, 1));
        }

        $lastHoursRaw = $request->query('last_hours');
        if ($lastHoursRaw !== null && $lastHoursRaw !== '') {
            $lastHours = max(1, min(168, (int) $lastHoursRaw));
            $bucketHours = (int) $request->query('bucket_hours', 1);
            if (! in_array($bucketHours, [1, 5, 10], true)) {
                $bucketHours = 1;
            }
            $capped = min($bucketHours, $lastHours);
            $bucketHours = 1;
            foreach ([1, 5, 10] as $b) {
                if ($b <= $capped) {
                    $bucketHours = $b;
                }
            }

            return response()->json($this->analytics->summary(null, null, null, $lastHours, $bucketHours));
        }

        $days = (int) $request->query('days', 30);
        $days = max(1, min(365, $days));

        return response()->json($this->analytics->summary($days, null, null, null, 1));
    }
}
