<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// PHP's built-in server (php -S) and some CGI setups do not populate HTTP_AUTHORIZATION.
// Copy Authorization from getallheaders() so Laravel can read Basic auth.
if (empty($_SERVER['HTTP_AUTHORIZATION'] ?? null)) {
    $hdrs = function_exists('getallheaders') ? getallheaders() : [];
    if (is_array($hdrs)) {
        foreach (['Authorization', 'authorization'] as $key) {
            if (! empty($hdrs[$key])) {
                $_SERVER['HTTP_AUTHORIZATION'] = $hdrs[$key];
                break;
            }
        }
    }
}

require __DIR__.'/../vendor/autoload.php';

$app = require_once __DIR__.'/../bootstrap/app.php';

$kernel = $app->make(Kernel::class);

$response = $kernel->handle(
    $request = Request::capture()
)->send();

$kernel->terminate($request, $response);
