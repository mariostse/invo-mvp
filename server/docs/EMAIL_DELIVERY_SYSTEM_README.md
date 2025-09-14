# Email Delivery System

## Overview

The Email Delivery System is a comprehensive solution for sending professional invoice emails with PDF attachments, tracking delivery status, and managing customizable email templates. It integrates with SendGrid for reliable email delivery and includes fallback support via Nodemailer.

## Features

### Core Email Functionality
- **SendGrid Integration**: Primary email service with webhook support for delivery tracking
- **Nodemailer Fallback**: Secondary email service for reliability
- **PDF Attachments**: Automatic PDF generation and attachment for invoices
- **Template System**: EJS-based email templates with variable replacement
- **Rate Limiting**: Built-in rate limiting (100 emails/hour) to prevent abuse
- **Queue System**: Email queuing for bulk operations and rate limit handling

### Email Templates
- **Professional Invoice Template**: HTML and plain text versions
- **Payment Reminder Template**: Automated reminder emails
- **Payment Receipt Template**: Confirmation emails
- **Custom Templates**: User-defined templates with full customization
- **Variable Support**: Dynamic content replacement ({{customer.name}}, {{invoice.total}}, etc.)

### Delivery Tracking
- **Real-time Status**: Track sent, delivered, opened, clicked, bounced, failed
- **SendGrid Webhooks**: Automatic status updates via webhook processing
- **Analytics**: Comprehensive email delivery statistics and reporting
- **Metadata**: User agent, IP address, and failure reason tracking

### Security & Reliability
- **Authentication**: All endpoints require user authentication
- **Validation**: Email validation, file size limits, and input sanitization
- **Error Handling**: Comprehensive error handling with graceful degradation
- **Retry Logic**: Automatic retry for failed deliveries
- **Fallback**: Multiple email service providers for reliability

## Architecture

### Backend Components

#### 1. EmailService (`server/services/EmailService.ts`)
Core service handling email operations:
- SendGrid and Nodemailer initialization
- Template compilation with EJS
- Email sending with attachments
- Rate limiting and queuing
- Webhook processing
- Analytics and reporting

#### 2. Models
- **EmailTemplate**: Stores email template definitions
- **EmailDelivery**: Tracks email delivery status and metadata

#### 3. Routes (`server/routes/email.ts`)
RESTful API endpoints for:
- Sending invoices via email
- Managing email templates
- Tracking delivery history
- Processing webhooks
- Sending test emails
- Analytics and statistics

### Database Schema

#### EmailTemplates Table
```sql
CREATE TABLE "EmailTemplates" (
  "id" SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL REFERENCES "Users"("id"),
  "name" VARCHAR(255) NOT NULL,
  "type" ENUM('invoice', 'reminder', 'receipt', 'welcome', 'custom') NOT NULL,
  "subject" VARCHAR(255) NOT NULL,
  "htmlBody" TEXT NOT NULL,
  "textBody" TEXT NOT NULL,
  "availableVariables" JSON NOT NULL DEFAULT '[]',
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "lastUsed" TIMESTAMP,
  "usageCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

#### EmailDeliveries Table
```sql
CREATE TABLE "EmailDeliveries" (
  "id" SERIAL PRIMARY KEY,
  "invoiceId" INTEGER NOT NULL REFERENCES "Invoices"("id"),
  "customerId" INTEGER NOT NULL REFERENCES "Customers"("id"),
  "recipient" VARCHAR(255) NOT NULL,
  "subject" VARCHAR(255) NOT NULL,
  "templateType" VARCHAR(255) NOT NULL,
  "messageId" VARCHAR(255) NOT NULL UNIQUE,
  "status" ENUM('sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed') NOT NULL DEFAULT 'sent',
  "sentAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deliveredAt" TIMESTAMP,
  "openedAt" TIMESTAMP,
  "clickedAt" TIMESTAMP,
  "failureReason" TEXT,
  "userAgent" VARCHAR(255),
  "ipAddress" VARCHAR(255),
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### Invoice Email Operations

#### Send Invoice via Email
```http
POST /api/invoices/:id/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "templateType": "invoice",
  "customMessage": "Optional custom message"
}
```

#### Get Email History for Invoice
```http
GET /api/invoices/:id/email-history
Authorization: Bearer <token>
```

### Email Template Management

#### List Email Templates
```http
GET /api/email/templates
Authorization: Bearer <token>
```

#### Create Custom Template
```http
POST /api/email/templates
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Custom Template",
  "type": "invoice",
  "subject": "Invoice {{invoice.invoiceNumber}}",
  "htmlBody": "<!DOCTYPE html>...",
  "textBody": "Plain text version...",
  "availableVariables": ["{{customer.name}}", "{{invoice.total}}"],
  "isDefault": false
}
```

#### Update Template
```http
PUT /api/email/templates/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Template Name",
  "isActive": true
}
```

#### Delete Template
```http
DELETE /api/email/templates/:id
Authorization: Bearer <token>
```

### Email Testing & Analytics

#### Send Test Email
```http
POST /api/email/test
Authorization: Bearer <token>
Content-Type: application/json

{
  "to": "test@example.com",
  "templateType": "invoice"
}
```

#### Get Email Analytics
```http
GET /api/email/analytics?days=30
Authorization: Bearer <token>
```

#### Get Email Statistics
```http
GET /api/email/stats?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

### SendGrid Webhook
```http
POST /api/email/webhook/sendgrid
Content-Type: application/json

[
  {
    "event": "delivered",
    "email": "recipient@example.com",
    "timestamp": 1640995200,
    "sg_message_id": "message_id",
    "sg_event_id": "event_id"
  }
]
```

## Email Templates

### Template Variables

#### Company Information
- `{{company.name}}` - Company name
- `{{company.email}}` - Company email
- `{{company.phone}}` - Company phone
- `{{company.website}}` - Company website
- `{{company.addressLine1}}` - Company address line 1
- `{{company.addressLine2}}` - Company address line 2
- `{{company.city}}` - Company city
- `{{company.state}}` - Company state
- `{{company.postalCode}}` - Company postal code
- `{{company.country}}` - Company country
- `{{company.logoUrl}}` - Company logo URL

#### Customer Information
- `{{customer.name}}` - Customer name
- `{{customer.contactPerson}}` - Contact person name
- `{{customer.email}}` - Customer email
- `{{customer.phone}}` - Customer phone
- `{{customer.addressLine1}}` - Customer address line 1
- `{{customer.addressLine2}}` - Customer address line 2
- `{{customer.city}}` - Customer city
- `{{customer.state}}` - Customer state
- `{{customer.postalCode}}` - Customer postal code
- `{{customer.country}}` - Customer country

#### Invoice Information
- `{{invoice.invoiceNumber}}` - Invoice number
- `{{invoice.issueDate}}` - Issue date
- `{{invoice.dueDate}}` - Due date
- `{{invoice.totalAmount}}` - Total amount
- `{{invoice.currency}}` - Currency
- `{{invoice.paymentLink}}` - Payment link
- `{{invoice.notes}}` - Invoice notes
- `{{invoice.items}}` - Invoice line items

#### Helper Functions
- `{{formatCurrency(amount, currency)}}` - Format currency
- `{{formatDate(date)}}` - Format date
- `{{formatDateTime(date)}}` - Format date and time

### Default Templates

#### 1. Professional Invoice Template
- **File**: `server/templates/email/invoice.ejs`
- **Type**: HTML with embedded CSS
- **Features**: Responsive design, company branding, payment button
- **Plain Text**: `server/templates/email/invoice.txt`

#### 2. Payment Reminder Template
- **Type**: Automated reminder emails
- **Features**: Overdue status, payment urgency, clear call-to-action

#### 3. Payment Receipt Template
- **Type**: Confirmation emails
- **Features**: Payment confirmation, receipt details, thank you message

## Configuration

### Environment Variables

#### SendGrid Configuration
```bash
SENDGRID_API_KEY=your_sendgrid_api_key
```

#### SMTP Fallback Configuration
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

#### General Configuration
```bash
DEFAULT_FROM_EMAIL=noreply@yourcompany.com
CORS_ORIGIN=http://localhost:3000
```

### Rate Limiting
- **Default Limit**: 100 emails per hour
- **Configurable**: Modify `RATE_LIMIT` constant in EmailService
- **Queue System**: Emails exceeding limit are queued for later delivery

## Usage Examples

### Sending an Invoice Email

```typescript
import { EmailService } from '../services/EmailService';

// Initialize the service
await EmailService.initialize();

// Send invoice email
const result = await EmailService.sendInvoiceEmail(
  invoice,
  customer,
  pdfBuffer,
  'invoice'
);

if (result.success) {
  console.log('Email sent successfully:', result.messageId);
} else {
  console.error('Failed to send email:', result.error);
}
```

### Creating a Custom Template

```typescript
import EmailTemplate from '../models/EmailTemplate';

const template = await EmailTemplate.create({
  userId: 1,
  name: 'Holiday Special',
  type: 'invoice',
  subject: '🎄 Holiday Invoice {{invoice.invoiceNumber}}',
  htmlBody: '<!DOCTYPE html>...',
  textBody: 'Plain text version...',
  availableVariables: ['{{invoice.invoiceNumber}}', '{{customer.name}}'],
  isDefault: false,
  isActive: true
});
```

### Processing Webhooks

```typescript
import { EmailService } from '../services/EmailService';

// Webhook data from SendGrid
const webhookData = {
  event: 'opened',
  email: 'recipient@example.com',
  timestamp: 1640995200,
  sg_message_id: 'message_id',
  sg_event_id: 'event_id'
};

// Process the webhook
await EmailService.processWebhook(webhookData);
```

## Testing

### Test Email Sending
```bash
# Send test email
curl -X POST http://localhost:5000/api/email/test \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"to": "test@example.com", "templateType": "invoice"}'
```

### Template Testing
```bash
# Get available templates
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/email/templates
```

## Monitoring & Analytics

### Delivery Statistics
- Total emails sent
- Delivery rates
- Open rates
- Click rates
- Bounce rates
- Failure rates

### Performance Metrics
- Average delivery time
- Top recipients
- Daily statistics
- Template usage statistics

### Webhook Monitoring
- Real-time delivery updates
- Bounce and spam handling
- User engagement tracking

## Security Considerations

### Authentication
- All endpoints require valid JWT tokens
- User-specific data isolation
- Template ownership validation

### Input Validation
- Email address validation
- File size limits (2MB max for attachments)
- Template content sanitization
- Rate limiting to prevent abuse

### Data Privacy
- Secure email transmission
- Encrypted webhook processing
- Audit logging for compliance

## Deployment

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL database
- SendGrid account (optional, Nodemailer fallback available)

### Installation
```bash
# Install dependencies
npm install @sendgrid/mail nodemailer ejs

# Install dev dependencies
npm install --save-dev @types/nodemailer
```

### Database Setup
```bash
# Run migrations
npx sequelize-cli db:migrate

# Run seeders
npx sequelize-cli db:seed:all
```

### Environment Configuration
1. Copy `.env.example` to `.env`
2. Configure SendGrid API key
3. Configure SMTP fallback settings
4. Set appropriate CORS origins

### SendGrid Webhook Setup
1. Configure webhook URL: `https://yourdomain.com/api/email/webhook/sendgrid`
2. Enable event types: delivered, opened, clicked, bounced, dropped, spamreport
3. Verify webhook authentication

## Troubleshooting

### Common Issues

#### SendGrid Not Working
- Verify API key is correct
- Check API key permissions
- Ensure webhook URL is accessible
- Check SendGrid account status

#### Emails Not Sending
- Verify SMTP configuration
- Check rate limiting
- Review error logs
- Test with Nodemailer fallback

#### Webhooks Not Processing
- Verify webhook URL accessibility
- Check webhook authentication
- Review webhook event types
- Monitor webhook logs

### Debug Mode
Enable detailed logging by setting environment variable:
```bash
DEBUG=email:*
```

### Error Handling
The system includes comprehensive error handling:
- Graceful degradation when services fail
- Detailed error logging
- User-friendly error messages
- Automatic retry mechanisms

## Future Enhancements

### Planned Features
- **Advanced Analytics**: A/B testing, conversion tracking
- **Template Editor**: Visual template builder
- **Bulk Operations**: Mass email sending with progress tracking
- **Advanced Scheduling**: Time-based email sending
- **Personalization**: Dynamic content based on customer behavior
- **Integration**: CRM and marketing tool integrations

### Performance Improvements
- **Caching**: Template and analytics caching
- **Async Processing**: Background email processing
- **Database Optimization**: Query optimization and indexing
- **CDN Integration**: Template asset delivery

## Support

### Documentation
- API Reference: See individual route files
- Template Guide: See template examples
- Configuration: See environment variables section

### Logs
- Application logs: Check server console output
- Email logs: Review EmailService logs
- Webhook logs: Monitor webhook processing

### Monitoring
- Email delivery rates
- Template performance
- System health metrics
- Error rate monitoring

---

This Email Delivery System provides a robust, scalable solution for professional email communication with comprehensive tracking and analytics capabilities.
