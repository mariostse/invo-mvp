<?php

$user = env('ADMIN_DASHBOARD_USER');
$pass = env('ADMIN_DASHBOARD_PASSWORD');

return [
    'admin_user' => is_string($user) ? trim($user) : '',
    // Do not trim password — trailing/leading spaces may be intentional
    'admin_password' => is_string($pass) ? $pass : '',
];
