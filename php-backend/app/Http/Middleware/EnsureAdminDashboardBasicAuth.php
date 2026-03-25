<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminDashboardBasicAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $expectedUser = config('analytics.admin_user');
        $expectedPass = config('analytics.admin_password');

        if (! is_string($expectedUser) || $expectedUser === ''
            || ! is_string($expectedPass) || $expectedPass === '') {
            return response()->json(['message' => 'Admin dashboard is not configured'], 503);
        }

        $auth = $request->header('Authorization', '');
        if (! str_starts_with($auth, 'Basic ')) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $decoded = base64_decode(substr($auth, 6), true);
        if ($decoded === false) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $colon = strpos($decoded, ':');
        if ($colon === false) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $user = substr($decoded, 0, $colon);
        $password = substr($decoded, $colon + 1);

        if (! hash_equals($expectedUser, $user) || ! hash_equals($expectedPass, $password)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        return $next($request);
    }
}
