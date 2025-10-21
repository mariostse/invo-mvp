<?php
/**
 * Simple test script to verify rate limiting is working
 * Run this from your backend directory: php test-rate-limiting.php
 */

echo "Testing Rate Limiting Implementation\n";
echo "==================================\n\n";

// Test configuration
$baseUrl = 'http://localhost:8000/api'; // Adjust if your backend runs on different port
$testEndpoint = '/pdf/test';

echo "Testing endpoint: {$baseUrl}{$testEndpoint}\n";
echo "Expected limit: 10 requests per minute per IP\n\n";

// Function to make HTTP request
function makeRequest($url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json'
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return [
        'code' => $httpCode,
        'response' => $response
    ];
}

// Test 1: Make 12 requests rapidly (should allow 10, block 2)
echo "Test 1: Making 12 rapid requests (should allow 10, block 2)\n";
echo "------------------------------------------------------------\n";

$successCount = 0;
$blockedCount = 0;

for ($i = 1; $i <= 12; $i++) {
    $result = makeRequest($baseUrl . $testEndpoint);
    
    if ($result['code'] === 200) {
        $successCount++;
        echo "Request {$i}: ✅ SUCCESS (200)\n";
    } elseif ($result['code'] === 429) {
        $blockedCount++;
        echo "Request {$i}: 🚫 BLOCKED (429 - Rate Limited)\n";
    } else {
        echo "Request {$i}: ❌ ERROR ({$result['code']})\n";
    }
    
    // Small delay to avoid overwhelming the server
    usleep(100000); // 0.1 second
}

echo "\nResults:\n";
echo "- Successful requests: {$successCount}\n";
echo "- Blocked requests: {$blockedCount}\n";

if ($successCount <= 10 && $blockedCount >= 2) {
    echo "✅ Rate limiting is working correctly!\n";
} else {
    echo "❌ Rate limiting may not be working as expected.\n";
}

echo "\n" . str_repeat("=", 50) . "\n";
echo "Rate limiting test completed.\n";
echo "Note: Wait 1 minute before running this test again to reset the rate limit.\n";
