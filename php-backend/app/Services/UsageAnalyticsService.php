<?php

namespace App\Services;

use App\Models\UsageAnalyticsEvent;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class UsageAnalyticsService
{
    public function record(
        string $visitorId,
        string $sessionId,
        string $eventType,
        ?string $path = null,
        string $source = 'client',
        ?int $durationSeconds = null,
        ?array $meta = null
    ): void {
        UsageAnalyticsEvent::query()->create([
            'visitor_id' => substr($visitorId, 0, 64),
            'session_id' => substr($sessionId, 0, 64),
            'event_type' => $eventType,
            'path' => $path ? substr($path, 0, 512) : null,
            'source' => substr($source, 0, 16),
            'duration_seconds' => $durationSeconds,
            'meta' => $meta,
            'created_at' => now(),
        ]);
    }

    public function summary(int $days): array
    {
        $from = Carbon::now()->subDays(max(1, min(365, $days)))->startOfDay();

        $base = UsageAnalyticsEvent::query()->where('created_at', '>=', $from);

        $pageViews = (clone $base)->where('event_type', 'page_view')->count();
        $pdfSuccess = (clone $base)->where('event_type', 'pdf_success')->count();
        $pdfFailure = (clone $base)->where('event_type', 'pdf_failure')->count();
        $pdfAttempt = (clone $base)->where('event_type', 'pdf_attempt')->count();

        $uniqueVisitors = (int) UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('event_type', 'page_view')
            ->selectRaw('COUNT(DISTINCT visitor_id) as c')
            ->value('c');

        $heartbeatTotals = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('event_type', 'heartbeat')
            ->selectRaw('visitor_id, COALESCE(SUM(duration_seconds), 0) as total_seconds')
            ->groupBy('visitor_id')
            ->orderByDesc('total_seconds')
            ->limit(50)
            ->get()
            ->map(fn ($r) => [
                'visitor_id' => $r->visitor_id,
                'seconds' => (int) $r->total_seconds,
            ])
            ->values()
            ->all();

        $secondsToPdf = $this->medianSecondsToFirstPdfSuccess($from);

        $heatmap = $this->dailyActivityHeatmap($from);

        return [
            'period_days' => $days,
            'from' => $from->toIso8601String(),
            'to' => Carbon::now()->toIso8601String(),
            'page_views' => $pageViews,
            'pdf_success' => $pdfSuccess,
            'pdf_failure' => $pdfFailure,
            'pdf_attempt' => $pdfAttempt,
            'unique_visitors' => $uniqueVisitors,
            'median_seconds_to_pdf_success' => $secondsToPdf,
            'time_per_visitor_seconds' => $heartbeatTotals,
            'heatmap' => $heatmap,
        ];
    }

    private function medianSecondsToFirstPdfSuccess(Carbon $from): ?float
    {
        $events = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->whereIn('event_type', ['page_view', 'pdf_success'])
            ->orderBy('created_at')
            ->get(['session_id', 'event_type', 'created_at']);

        $firstPageView = [];
        $firstPdf = [];
        foreach ($events as $e) {
            $sid = $e->session_id;
            if ($e->event_type === 'page_view' && ! isset($firstPageView[$sid])) {
                $firstPageView[$sid] = $e->created_at;
            }
            if ($e->event_type === 'pdf_success' && ! isset($firstPdf[$sid])) {
                $firstPdf[$sid] = $e->created_at;
            }
        }

        $deltas = [];
        foreach ($firstPdf as $sid => $pdfAt) {
            if (! isset($firstPageView[$sid])) {
                continue;
            }
            $pvAt = $firstPageView[$sid];
            if ($pdfAt->lt($pvAt)) {
                continue;
            }
            $deltas[] = $pdfAt->diffInSeconds($pvAt);
        }

        if ($deltas === []) {
            return null;
        }

        sort($deltas);
        $n = count($deltas);
        $mid = (int) floor(($n - 1) / 2);
        if ($n % 2 === 0) {
            return round(($deltas[$mid] + $deltas[$mid + 1]) / 2, 2);
        }

        return round((float) $deltas[$mid], 2);
    }

    private function dailyActivityHeatmap(Carbon $from): array
    {
        $driver = DB::getDriverName();

        $q = UsageAnalyticsEvent::query()->where('created_at', '>=', $from);

        if ($driver === 'pgsql') {
            $rows = (clone $q)
                ->selectRaw("to_char(created_at, 'YYYY-MM-DD') as day, COUNT(*) as c")
                ->groupByRaw("to_char(created_at, 'YYYY-MM-DD')")
                ->orderBy('day')
                ->get();
        } else {
            $rows = (clone $q)
                ->selectRaw('DATE(created_at) as day, COUNT(*) as c')
                ->groupByRaw('DATE(created_at)')
                ->orderBy('day')
                ->get();
        }

        return $rows->map(fn ($r) => [
            'date' => (string) $r->day,
            'count' => (int) $r->c,
        ])->values()->all();
    }
}
