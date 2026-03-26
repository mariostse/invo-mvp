<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class VisitorGeoService
{
    /**
     * Resolve client IP (honour X-Forwarded-For when behind a proxy).
     */
    public function clientIp(Request $request): ?string
    {
        $xff = $request->header('X-Forwarded-For');
        if (is_string($xff) && $xff !== '') {
            $parts = array_map('trim', explode(',', $xff));
            $first = $parts[0] ?? '';
            if ($first !== '' && filter_var($first, FILTER_VALIDATE_IP)) {
                return $first;
            }
        }

        $ip = $request->ip();

        return is_string($ip) && $ip !== '' ? $ip : null;
    }

    /**
     * @return array{country_code: string, country_name: string, region: string|null}|null
     */
    public function lookup(?string $ip): ?array
    {
        if ($ip === null || $ip === '' || $this->isNonPublicIp($ip)) {
            return null;
        }

        return Cache::remember('visitor_geo:'.md5($ip), 86400 * 7, function () use ($ip) {
            try {
                $response = Http::timeout(2.5)
                    ->acceptJson()
                    ->get('https://ipwho.is/'.rawurlencode($ip));

                if (! $response->successful()) {
                    return null;
                }

                $j = $response->json();
                if (! is_array($j) || empty($j['success'])) {
                    return null;
                }

                $code = strtoupper(substr((string) ($j['country_code'] ?? ''), 0, 2));
                if ($code === '' || $code === 'XX') {
                    return null;
                }

                $name = substr((string) ($j['country'] ?? ''), 0, 128);
                $region = isset($j['region']) ? substr((string) $j['region'], 0, 128) : null;

                return [
                    'country_code' => $code,
                    'country_name' => $name !== '' ? $name : $code,
                    'region' => $region !== '' ? $region : null,
                ];
            } catch (\Throwable) {
                return null;
            }
        });
    }

    private function isNonPublicIp(string $ip): bool
    {
        if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
            return ! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
        }

        if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
            $lower = strtolower($ip);

            return $lower === '::1' || str_starts_with($lower, 'fe80:') || str_starts_with($lower, 'fc00:') || str_starts_with($lower, 'fd00:');
        }

        return true;
    }
}
