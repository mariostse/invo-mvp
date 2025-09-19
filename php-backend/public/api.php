<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$requestUri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

// Health check endpoint
if ($requestUri === '/api/health' && $method === 'GET') {
    echo json_encode([
        'status' => 'ok',
        'timestamp' => date('Y-m-d H:i:s'),
        'backend' => 'PHP/Laravel'
    ]);
    exit();
}

// Default response for any other endpoint
http_response_code(200);
echo json_encode([
    'message' => 'PHP Backend is running',
    'endpoint' => $requestUri,
    'method' => $method,
    'timestamp' => date('Y-m-d H:i:s')
]);
?>
