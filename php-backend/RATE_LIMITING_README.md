# Rate Limiting Configuration

## Overview
This document describes the rate limiting implementation for the Invo MVP backend API to protect against abuse and control Railway hosting costs.

## Rate Limits Applied

### PDF Generation Routes (Heavy Resource Usage)
**Limit**: 10 requests per minute per IP address

**Affected Endpoints**:
- `POST /api/pdf/invoice` - Generate PDF for existing invoice
- `POST /api/pdf/draft` - Generate PDF for draft invoice  
- `POST /api/pdf/test` - Test PDF generation
- `GET /api/invoices/{invoice}/pdf` - Generate PDF for specific invoice

**Middleware**: `throttle:10,1`
- `10` = Maximum 10 requests
- `1` = Per 1 minute window

### Template Management Routes (Light Resource Usage)
**Limit**: 30 requests per minute per IP address

**Affected Endpoints**:
- `GET /api/pdf/templates` - Get available templates
- `GET /api/pdf/template/config` - Get template configuration

**Middleware**: `throttle:30,1`

### Unrestricted Routes
These routes have no rate limiting as they are lightweight:

- `GET /api/pdf/download` - Download existing PDF
- `GET /api/pdf/preview` - Get PDF preview
- `GET /api/pdf/health` - Health check
- `POST /api/pdf/cleanup` - Cleanup browser instances

## Rate Limiting Behavior

### When Limit is Exceeded
- **HTTP Status**: 429 (Too Many Requests)
- **Response Headers**:
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Requests remaining in current window
  - `Retry-After`: Seconds until limit resets

### Example Response (Rate Limited)
```json
{
    "message": "Too Many Attempts.",
    "exception": "Illuminate\\Http\\Exceptions\\ThrottleRequestsException"
}
```

## Testing Rate Limits

### Manual Testing
Use the provided test script:
```bash
cd php-backend
php test-rate-limiting.php
```

### Expected Behavior
- First 10 requests: ✅ Success (200)
- Requests 11+: 🚫 Blocked (429)
- After 1 minute: Reset counter

## Railway Cost Protection

### Cost Analysis
- **Per PDF Generation**: ~$0.0001 - $0.0003
- **With 10/minute limit**: Max ~$0.18/hour per IP
- **Monthly cost per IP**: ~$130 (if hitting limit constantly)
- **Realistic usage**: Most users will use <1% of limit

### Protection Benefits
1. **Prevents abuse**: Stops malicious users from exhausting resources
2. **Cost control**: Limits Railway usage charges
3. **Service stability**: Prevents server overload
4. **Fair usage**: Ensures resources available for all users

## Configuration

### Laravel Throttle Middleware
Rate limiting uses Laravel's built-in `ThrottleRequests` middleware:

```php
// In routes/api.php
Route::middleware(['throttle:10,1'])->group(function () {
    Route::post('/pdf/invoice', [PdfController::class, 'generateInvoicePdf']);
    Route::post('/pdf/draft', [PdfController::class, 'generateDraftPdf']);
    Route::post('/pdf/test', [PdfController::class, 'testPdfGeneration']);
});
```

### Customization
To modify rate limits, update the middleware parameters:
- `throttle:X,Y` where:
  - `X` = Maximum requests
  - `Y` = Time window in minutes

## Monitoring

### Railway Dashboard
Monitor usage in Railway dashboard:
- CPU/Memory usage
- Request volume
- Cost tracking

### Application Logs
Check Laravel logs for rate limiting events:
```bash
tail -f storage/logs/laravel.log | grep -i throttle
```

## Troubleshooting

### Common Issues

1. **Rate limit too strict**
   - Increase limit: `throttle:20,1` (20 per minute)
   - Or extend window: `throttle:10,5` (10 per 5 minutes)

2. **Rate limit too lenient**
   - Decrease limit: `throttle:5,1` (5 per minute)
   - Add user-based limits for authenticated users

3. **False positives**
   - Check for shared IP addresses (offices, schools)
   - Consider user-based limiting for authenticated users

### Emergency Override
To temporarily disable rate limiting:
```php
// Comment out middleware in routes/api.php
// Route::middleware(['throttle:10,1'])->group(function () {
    Route::post('/pdf/invoice', [PdfController::class, 'generateInvoicePdf']);
// });
```

## Future Enhancements

### User-Based Limiting
For authenticated users, consider user-based limits:
```php
Route::middleware(['auth', 'throttle:50,1'])->group(function () {
    // Higher limits for authenticated users
});
```

### Tiered Limits
Implement different limits based on user subscription:
- Free users: 10/minute
- Premium users: 100/minute
- Enterprise: 1000/minute

### Geographic Limits
Consider different limits by region to account for shared IPs.
