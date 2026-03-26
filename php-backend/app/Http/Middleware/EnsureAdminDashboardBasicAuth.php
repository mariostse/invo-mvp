<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminDashboardBasicAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $expectedUser = (string) config('analytics.admin_user');
        $expectedPass = (string) config('analytics.admin_password');

        if ($expectedUser === '' || $expectedPass === '') {
            return response()->json(['message' => 'Admin dashboard is not configured'], 503);
        }

        $user = null;
        $password = null;

        $auth = (string) $request->header('Authorization', '');
        if (str_starts_with($auth, 'Basic ')) {
            $decoded = base64_decode(substr($auth, 6), true);
            if ($decoded !== false) {
                $colon = strpos($decoded, ':');
                if ($colon !== false) {
                    $user = substr($decoded, 0, $colon);
                    $password = substr($decoded, $colon + 1);
                }
            }
        }

        // Fallback when Authorization is stripped (common with php -S); client sends same values.
        if ($user === null || $password === null) {
            $xu = $request->header('X-Admin-User');
            $xp = $request->header('X-Admin-Password');
            if (is_string($xu) && $xu !== '' && is_string($xp)) {
                $user = $xu;
                $password = $xp;
            }
        }

        if ($user === null || $password === null) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $user = trim($user);

        if (! hash_equals($expectedUser, $user) || ! hash_equals($expectedPass, $password)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        return $next($request);
    }
}
