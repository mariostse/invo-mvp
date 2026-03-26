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
        ?array $meta = null,
        ?array $geo = null
    ): void {
        UsageAnalyticsEvent::query()->create([
            'visitor_id' => substr($visitorId, 0, 64),
            'session_id' => substr($sessionId, 0, 64),
            'event_type' => $eventType,
            'path' => $path ? substr($path, 0, 512) : null,
            'source' => substr($source, 0, 16),
            'country_code' => isset($geo['country_code']) ? substr((string) $geo['country_code'], 0, 2) : null,
            'country_name' => isset($geo['country_name']) ? substr((string) $geo['country_name'], 0, 128) : null,
            'region' => isset($geo['region']) ? substr((string) $geo['region'], 0, 128) : null,
            'duration_seconds' => $durationSeconds,
            'meta' => $meta,
            'created_at' => now(),
        ]);
    }

    /**
     * @param  int|null  $days  Rolling window when from/to/last_hours not used
     * @param  int|null  $lastHours  Rolling window in hours (mutually exclusive with days / from-to dates)
     * @param  int  $bucketHours  Bucket size for timeseries when using last_hours (1, 5, or 10)
     * @return array<string, mixed>
     */
    public function summary(?int $days = null, ?string $fromStr = null, ?string $toStr = null, ?int $lastHours = null, int $bucketHours = 1): array
    {
        [$from, $to] = $this->resolveRange($days ?? 30, $fromStr, $toStr, $lastHours);

        $base = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to);

        $pageViews = (clone $base)->where('event_type', 'page_view')->count();
        $pdfSuccess = (clone $base)->where('event_type', 'pdf_success')->count();
        $pdfFailure = (clone $base)->where('event_type', 'pdf_failure')->count();
        $pdfAttempt = (clone $base)->where('event_type', 'pdf_attempt')->count();

        $uniqueVisitors = (int) UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'page_view')
            ->selectRaw('COUNT(DISTINCT visitor_id) as c')
            ->value('c');

        $heartbeatTotals = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'heartbeat')
            ->selectRaw('visitor_id, COALESCE(SUM(duration_seconds), 0) as total_seconds')
            ->groupBy('visitor_id')
            ->orderByDesc('total_seconds')
            ->limit(500)
            ->get()
            ->map(fn ($r) => [
                'visitor_id' => $r->visitor_id,
                'seconds' => (int) $r->total_seconds,
            ])
            ->values()
            ->all();

        $secondsToPdf = $this->medianSecondsToFirstPdfSuccess($from, $to);

        $heatmap = $this->dailyActivityHeatmap($from, $to);
        $heatmapWeekdayHour = $this->weekdayHourHeatmap($from, $to);

        $periodDays = max(1, $from->copy()->startOfDay()->diffInDays($to->copy()->startOfDay()) + 1);
        $periodHours = max(0, $from->diffInMinutes($to) / 60);

        $timeseriesDaily = $lastHours !== null ? [] : $this->timeseriesDaily($from, $to);
        $effectiveBucket = $lastHours !== null ? $this->normalizeBucketHours($lastHours, $bucketHours) : 1;
        $timeseries = $lastHours !== null
            ? $this->timeseriesBucketed($from, $to, $effectiveBucket)
            : $this->timeseriesFromDaily($timeseriesDaily);

        return [
            'period_days' => $periodDays,
            'period_hours' => round($periodHours, 2),
            'last_hours' => $lastHours,
            'bucket_hours' => $lastHours !== null ? $effectiveBucket : null,
            'from' => $from->toIso8601String(),
            'to' => $to->toIso8601String(),
            'page_views' => $pageViews,
            'pdf_success' => $pdfSuccess,
            'pdf_failure' => $pdfFailure,
            'pdf_attempt' => $pdfAttempt,
            'unique_visitors' => $uniqueVisitors,
            'median_seconds_to_pdf_success' => $secondsToPdf,
            'time_per_visitor_seconds' => $heartbeatTotals,
            'heatmap' => $heatmap,
            'heatmap_weekday_hour' => $heatmapWeekdayHour,
            'visitors_by_country' => $this->visitorsByCountry($from, $to),
            'timezone_distribution' => $this->timezoneDistribution($from, $to),
            'locale_distribution' => $this->localeDistribution($from, $to),
            'timeseries_daily' => $timeseriesDaily,
            'timeseries' => $timeseries,
            'top_paths' => $this->topPaths($from, $to, 15),
            'funnel' => $this->funnelSessions($from, $to),
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $daily
     * @return list<array<string, mixed>>
     */
    private function timeseriesFromDaily(array $daily): array
    {
        $out = [];
        foreach ($daily as $row) {
            $d = $row['date'] ?? '';
            $out[] = array_merge($row, [
                'label' => strlen((string) $d) >= 10 ? substr((string) $d, 5) : (string) $d,
            ]);
        }

        return $out;
    }

    /**
     * Hour-bucketed series for short rolling windows (same keys as timeseries_daily rows + label).
     *
     * @return list<array{date: string, label: string, page_views: int, pdf_success: int, pdf_failure: int, pdf_attempt: int, unique_visitors: int}>
     */
    private function timeseriesBucketed(Carbon $from, Carbon $to, int $bucketHours): array
    {
        $bucketSec = max(3600, $bucketHours * 3600);
        $driver = DB::getDriverName();
        $table = (new UsageAnalyticsEvent)->getTable();

        $countsByType = function (string $type) use ($from, $to, $bucketSec, $driver, $table): array {
            if ($driver === 'pgsql') {
                $rows = DB::select(
                    "SELECT (floor(extract(epoch from created_at) / ?) * ?)::bigint AS ts, COUNT(*)::int AS c
                     FROM {$table} WHERE created_at >= ? AND created_at <= ? AND event_type = ?
                     GROUP BY 1 ORDER BY 1",
                    [$bucketSec, $bucketSec, $from, $to, $type]
                );
            } elseif ($driver === 'sqlite') {
                $rows = DB::select(
                    "SELECT (CAST(strftime('%s', created_at) AS INTEGER) / ?) * ? AS ts, COUNT(*) AS c
                     FROM {$table} WHERE created_at >= ? AND created_at <= ? AND event_type = ?
                     GROUP BY 1 ORDER BY 1",
                    [$bucketSec, $bucketSec, $from, $to, $type]
                );
            } else {
                $rows = DB::select(
                    "SELECT FLOOR(UNIX_TIMESTAMP(created_at) / ?) * ? AS ts, COUNT(*) AS c
                     FROM {$table} WHERE created_at >= ? AND created_at <= ? AND event_type = ?
                     GROUP BY 1 ORDER BY 1",
                    [$bucketSec, $bucketSec, $from, $to, $type]
                );
            }
            $out = [];
            foreach ($rows as $r) {
                $out[(int) $r->ts] = (int) $r->c;
            }

            return $out;
        };

        $uvMap = [];
        if ($driver === 'pgsql') {
            $uvRows = DB::select(
                "SELECT (floor(extract(epoch from created_at) / ?) * ?)::bigint AS ts, COUNT(DISTINCT visitor_id)::int AS c
                 FROM {$table} WHERE created_at >= ? AND created_at <= ? AND event_type = 'page_view'
                 GROUP BY 1 ORDER BY 1",
                [$bucketSec, $bucketSec, $from, $to]
            );
        } elseif ($driver === 'sqlite') {
            $uvRows = DB::select(
                "SELECT ts, COUNT(DISTINCT visitor_id) AS c FROM (
                    SELECT (CAST(strftime('%s', created_at) AS INTEGER) / ?) * ? AS ts, visitor_id
                    FROM {$table} WHERE created_at >= ? AND created_at <= ? AND event_type = 'page_view'
                ) g GROUP BY ts ORDER BY ts",
                [$bucketSec, $bucketSec, $from, $to]
            );
        } else {
            $uvRows = DB::select(
                "SELECT FLOOR(UNIX_TIMESTAMP(created_at) / ?) * ? AS ts, COUNT(DISTINCT visitor_id) AS c
                 FROM {$table} WHERE created_at >= ? AND created_at <= ? AND event_type = 'page_view'
                 GROUP BY 1 ORDER BY 1",
                [$bucketSec, $bucketSec, $from, $to]
            );
        }
        foreach ($uvRows as $r) {
            $uvMap[(int) $r->ts] = (int) $r->c;
        }

        $pv = $countsByType('page_view');
        $ps = $countsByType('pdf_success');
        $pf = $countsByType('pdf_failure');
        $pa = $countsByType('pdf_attempt');

        $startTs = (int) floor($from->timestamp / $bucketSec) * $bucketSec;
        $endTs = (int) $to->timestamp;
        if ($startTs > $endTs) {
            return [];
        }
        $out = [];
        for ($t = $startTs; $t <= $endTs; $t += $bucketSec) {
            $carbonStart = Carbon::createFromTimestamp($t);
            $out[] = [
                'date' => $carbonStart->toIso8601String(),
                'label' => $this->formatBucketLabel($carbonStart, $bucketHours, $from, $to),
                'page_views' => (int) ($pv[$t] ?? 0),
                'pdf_success' => (int) ($ps[$t] ?? 0),
                'pdf_failure' => (int) ($pf[$t] ?? 0),
                'pdf_attempt' => (int) ($pa[$t] ?? 0),
                'unique_visitors' => (int) ($uvMap[$t] ?? 0),
            ];
        }

        return $out;
    }

    /**
     * Largest allowed bucket in {1, 5, 10} that does not exceed the rolling window or requested size.
     */
    private function normalizeBucketHours(int $lastHours, int $requested): int
    {
        $capped = min(max(1, $requested), $lastHours);
        $best = 1;
        foreach ([1, 5, 10] as $b) {
            if ($b <= $capped) {
                $best = $b;
            }
        }

        return $best;
    }

    private function formatBucketLabel(Carbon $bucketStart, int $bucketHours, Carbon $rangeFrom, Carbon $rangeTo): string
    {
        if ($rangeFrom->diffInDays($rangeTo) < 2) {
            return $bucketStart->format('H:i');
        }

        return $bucketStart->format('M j H:i');
    }

    /**
     * @return array{0: Carbon, 1: Carbon}
     */
    private function resolveRange(int $days, ?string $fromStr, ?string $toStr, ?int $lastHours): array
    {
        $now = Carbon::now();

        if ($lastHours !== null && $lastHours > 0) {
            $h = max(1, min(168, $lastHours));

            return [$now->copy()->subHours($h), $now->copy()];
        }

        if (is_string($fromStr) && $fromStr !== '' && is_string($toStr) && $toStr !== '') {
            $from = Carbon::parse($fromStr)->startOfDay();
            $to = Carbon::parse($toStr)->endOfDay();
            if ($from->gt($to)) {
                [$from, $to] = [$to->copy()->startOfDay(), $from->copy()->endOfDay()];
            }
            $maxSpan = 366;
            if ($from->diffInDays($to) > $maxSpan) {
                $to = $from->copy()->addDays($maxSpan)->endOfDay();
            }
            if ($to->gt($now)) {
                $to = $now->copy();
            }

            return [$from, $to];
        }

        $d = max(1, min(365, $days));

        return [
            $now->copy()->subDays($d)->startOfDay(),
            $now->copy(),
        ];
    }

    private function medianSecondsToFirstPdfSuccess(Carbon $from, Carbon $to): ?float
    {
        $events = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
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

    private function dailyActivityHeatmap(Carbon $from, Carbon $to): array
    {
        $driver = DB::getDriverName();

        $q = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to);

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

    /**
     * @return list<array{country_code: string, country_name: string, visitors: int}>
     */
    private function visitorsByCountry(Carbon $from, Carbon $to): array
    {
        $rows = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'page_view')
            ->whereNotNull('country_code')
            ->orderBy('created_at')
            ->get(['visitor_id', 'country_code', 'country_name']);

        $first = [];
        foreach ($rows as $r) {
            if (! isset($first[$r->visitor_id])) {
                $first[$r->visitor_id] = [
                    'country_code' => $r->country_code,
                    'country_name' => $r->country_name ?? $r->country_code,
                ];
            }
        }

        $agg = [];
        foreach ($first as $loc) {
            $code = $loc['country_code'];
            if (! isset($agg[$code])) {
                $agg[$code] = [
                    'country_code' => $code,
                    'country_name' => $loc['country_name'],
                    'visitors' => 0,
                ];
            }
            $agg[$code]['visitors']++;
        }

        usort($agg, fn ($a, $b) => $b['visitors'] <=> $a['visitors']);

        return array_slice(array_values($agg), 0, 25);
    }

    /**
     * @return list<array{timezone: string, visitors: int}>
     */
    private function timezoneDistribution(Carbon $from, Carbon $to): array
    {
        $rows = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'page_view')
            ->orderBy('created_at')
            ->get(['visitor_id', 'meta']);

        $first = [];
        foreach ($rows as $r) {
            $meta = $r->meta;
            $tz = is_array($meta) && isset($meta['tz']) && is_string($meta['tz']) ? trim($meta['tz']) : '';
            if ($tz === '') {
                continue;
            }
            if (! isset($first[$r->visitor_id])) {
                $first[$r->visitor_id] = substr($tz, 0, 64);
            }
        }

        $counts = [];
        foreach ($first as $tz) {
            $counts[$tz] = ($counts[$tz] ?? 0) + 1;
        }
        arsort($counts);
        $out = [];
        foreach ($counts as $tz => $c) {
            $out[] = ['timezone' => $tz, 'visitors' => $c];
            if (count($out) >= 12) {
                break;
            }
        }

        return $out;
    }

    /**
     * @return list<array{locale: string, visitors: int}>
     */
    private function localeDistribution(Carbon $from, Carbon $to): array
    {
        $rows = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'page_view')
            ->orderBy('created_at')
            ->get(['visitor_id', 'meta']);

        $first = [];
        foreach ($rows as $r) {
            $meta = $r->meta;
            $lang = is_array($meta) && isset($meta['lang']) && is_string($meta['lang']) ? trim($meta['lang']) : '';
            if ($lang === '') {
                continue;
            }
            if (! isset($first[$r->visitor_id])) {
                $first[$r->visitor_id] = substr($lang, 0, 32);
            }
        }

        $counts = [];
        foreach ($first as $lang) {
            $counts[$lang] = ($counts[$lang] ?? 0) + 1;
        }
        arsort($counts);
        $out = [];
        foreach ($counts as $lang => $c) {
            $out[] = ['locale' => $lang, 'visitors' => $c];
            if (count($out) >= 12) {
                break;
            }
        }

        return $out;
    }

    /**
     * @return array{matrix: list<list<int>>, max: int, row_labels: list<string>}
     */
    private function weekdayHourHeatmap(Carbon $from, Carbon $to): array
    {
        $driver = DB::getDriverName();
        $matrix = [];
        for ($d = 0; $d < 7; $d++) {
            $matrix[$d] = array_fill(0, 24, 0);
        }
        $max = 0;

        if ($driver === 'pgsql') {
            $rows = DB::select(
                'SELECT EXTRACT(ISODOW FROM created_at)::int - 1 AS dow, EXTRACT(HOUR FROM created_at)::int AS hr, COUNT(*)::int AS c
                 FROM usage_analytics_events WHERE created_at >= ? AND created_at <= ? GROUP BY 1, 2',
                [$from, $to]
            );
            foreach ($rows as $r) {
                $d = (int) $r->dow;
                $h = (int) $r->hr;
                if ($d >= 0 && $d < 7 && $h >= 0 && $h < 24) {
                    $c = (int) $r->c;
                    $matrix[$d][$h] = $c;
                    $max = max($max, $c);
                }
            }
        } else {
            $events = UsageAnalyticsEvent::query()
                ->where('created_at', '>=', $from)
                ->where('created_at', '<=', $to)
                ->get(['created_at']);
            foreach ($events as $e) {
                $dt = $e->created_at;
                $d = (int) $dt->isoWeekday() - 1;
                $h = (int) $dt->format('G');
                $matrix[$d][$h]++;
                $max = max($max, $matrix[$d][$h]);
            }
        }

        $rowLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

        return [
            'matrix' => $matrix,
            'max' => $max,
            'row_labels' => $rowLabels,
        ];
    }

    /**
     * Daily series for charts (UTC dates). Gaps filled with zeros.
     *
     * @return list<array{date: string, page_views: int, pdf_success: int, pdf_failure: int, pdf_attempt: int, unique_visitors: int}>
     */
    private function timeseriesDaily(Carbon $from, Carbon $to): array
    {
        $driver = DB::getDriverName();
        $dayExpr = $driver === 'pgsql' ? "to_char(created_at, 'YYYY-MM-DD')" : 'DATE(created_at)';

        $normDayKey = static function ($day): string {
            if ($day instanceof Carbon) {
                return $day->format('Y-m-d');
            }

            return substr((string) $day, 0, 10);
        };

        $countsByType = function (string $type) use ($from, $to, $dayExpr, $driver, $normDayKey) {
            $rows = UsageAnalyticsEvent::query()
                ->where('created_at', '>=', $from)
                ->where('created_at', '<=', $to)
                ->where('event_type', $type)
                ->selectRaw("$dayExpr as day, COUNT(*) as c")
                ->groupByRaw($driver === 'pgsql' ? "to_char(created_at, 'YYYY-MM-DD')" : 'DATE(created_at)')
                ->get();
            $out = [];
            foreach ($rows as $row) {
                $out[$normDayKey($row->day)] = (int) $row->c;
            }

            return $out;
        };

        $pv = $countsByType('page_view');
        $ps = $countsByType('pdf_success');
        $pf = $countsByType('pdf_failure');
        $pa = $countsByType('pdf_attempt');

        $uvRows = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'page_view')
            ->selectRaw("$dayExpr as day, COUNT(DISTINCT visitor_id) as c")
            ->groupByRaw($driver === 'pgsql' ? "to_char(created_at, 'YYYY-MM-DD')" : 'DATE(created_at)')
            ->get();
        $uv = [];
        foreach ($uvRows as $row) {
            $uv[$normDayKey($row->day)] = (int) $row->c;
        }

        $out = [];
        $startDay = $from->copy()->startOfDay();
        $endDay = $to->copy()->startOfDay();
        for ($d = $startDay->copy(); $d->lte($endDay); $d->addDay()) {
            $key = $d->format('Y-m-d');
            $out[] = [
                'date' => $key,
                'page_views' => (int) ($pv[$key] ?? 0),
                'pdf_success' => (int) ($ps[$key] ?? 0),
                'pdf_failure' => (int) ($pf[$key] ?? 0),
                'pdf_attempt' => (int) ($pa[$key] ?? 0),
                'unique_visitors' => (int) ($uv[$key] ?? 0),
            ];
        }

        return $out;
    }

    /**
     * @return list<array{path: string, count: int}>
     */
    private function topPaths(Carbon $from, Carbon $to, int $limit): array
    {
        $rows = UsageAnalyticsEvent::query()
            ->where('created_at', '>=', $from)
            ->where('created_at', '<=', $to)
            ->where('event_type', 'page_view')
            ->whereNotNull('path')
            ->where('path', '!=', '')
            ->selectRaw('path, COUNT(*) as c')
            ->groupBy('path')
            ->orderByDesc('c')
            ->limit($limit)
            ->get();

        return $rows->map(fn ($r) => [
            'path' => (string) $r->path,
            'count' => (int) $r->c,
        ])->values()->all();
    }

    /**
     * Distinct sessions per stage (approximate funnel).
     *
     * @return array{sessions_page_view: int, sessions_pdf_attempt: int, sessions_pdf_success: int, sessions_pdf_failure: int}
     */
    private function funnelSessions(Carbon $from, Carbon $to): array
    {
        $one = function (string $type) use ($from, $to) {
            return (int) UsageAnalyticsEvent::query()
                ->where('created_at', '>=', $from)
                ->where('created_at', '<=', $to)
                ->where('event_type', $type)
                ->selectRaw('COUNT(DISTINCT session_id) as c')
                ->value('c');
        };

        return [
            'sessions_page_view' => $one('page_view'),
            'sessions_pdf_attempt' => $one('pdf_attempt'),
            'sessions_pdf_success' => $one('pdf_success'),
            'sessions_pdf_failure' => $one('pdf_failure'),
        ];
    }
}
