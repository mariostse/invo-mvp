# PDF Generation System & Template Engine

## Overview

This document describes the comprehensive PDF generation system, template engine, and email functionality implemented for the invoice management system. The system provides high-quality PDF generation, customizable templates, and automated email delivery.

## Architecture

### Core Components

1. **PDFGenerationService** - Handles PDF creation using PDFKit
2. **InvoiceTemplateService** - Manages template compilation with Handlebars
3. **EmailService** - Handles email delivery with PDF attachments
4. **InvoiceController** - Business logic for invoice operations
5. **Template System** - Built-in and custom invoice templates

## PDF Generation Service

### Features

- **High-Quality Output**: 300 DPI resolution for print-ready PDFs
- **Multiple Paper Sizes**: Support for A4, Letter, Legal, and custom sizes
- **Template Integration**: Seamless integration with Handlebars templates
- **Watermark Support**: Automatic watermarking for draft invoices
- **Performance Optimization**: PDF caching and background generation
- **Error Handling**: Comprehensive error recovery and validation

### Usage

```typescript
import { PDFGenerationService } from '../services/PDFGenerationService';

// Generate PDF with custom options
const pdfBuffer = await PDFGenerationService.generateInvoicePDF(
  invoice,
  customer,
  template,
  {
    customizations: {
      primaryColor: '#3B82F6',
      fontFamily: 'inter'
    },
    paperSize: 'A4'
  }
);
```

### Paper Sizes Supported

- **A4** (210 × 297 mm) - International standard
- **Letter** (8.5 × 11 in) - US standard
- **Legal** (8.5 × 14 in) - US legal documents
- **Custom** - User-defined dimensions

### Performance Features

- **PDF Caching**: Caches generated PDFs for unchanged invoices
- **Background Processing**: Handles large files without blocking
- **Memory Management**: Efficient memory usage for concurrent requests
- **Template Pre-compilation**: Compiles templates once for reuse

## Template Engine

### Handlebars Integration

The system uses Handlebars for powerful template compilation with:

- **Custom Helpers**: Currency formatting, date formatting, address formatting
- **Conditional Logic**: Show/hide sections based on data
- **Loop Support**: Dynamic line item rendering
- **Variable Interpolation**: Real-time data insertion

### Built-in Templates

#### 1. Modern Template
- Clean, contemporary design
- Blue/gray color scheme
- Large typography
- Minimal borders
- Logo prominence

#### 2. Classic Template
- Traditional business layout
- Black/white with accent color
- Formal typography
- Clear table borders
- Professional appearance

#### 3. Minimal Template
- Ultra-clean design
- Lots of white space
- Simple typography
- Subtle dividers
- Focus on content

### Template Customization

```typescript
interface TemplateCustomization {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: 'inter' | 'roboto' | 'open-sans';
  logoPosition: 'left' | 'center' | 'right';
  showTaxNumber: boolean;
  showPaymentTerms: boolean;
  customCSS?: string;
}
```

### Custom Helpers

#### Currency Formatting
```handlebars
{{formatCurrency amount currency}}
```

#### Date Formatting
```handlebars
{{formatDate issueDate "long"}}
```

#### Address Formatting
```handlebars
{{formatAddress billingAddress}}
```

#### Conditional Rendering
```handlebars
{{#ifShow showTaxNumber}}
  <div class="tax-info">...</div>
{{/ifShow}}
```

## Email Service

### Features

- **Multiple Email Types**: Invoice delivery, payment reminders, confirmations
- **HTML Templates**: Professional email layouts
- **PDF Attachments**: Automatic PDF generation and attachment
- **Environment Support**: Development (Ethereal) and production (SendGrid, AWS SES)
- **Error Handling**: Comprehensive error handling and retry logic

### Email Types

#### 1. Invoice Email
- Professional invoice delivery
- PDF attachment
- Customizable message
- Company branding

#### 2. Payment Reminder
- Automated overdue notifications
- Urgent payment requests
- Professional tone
- Clear call-to-action

#### 3. Payment Confirmation
- Payment receipt
- Transaction details
- Professional confirmation
- Customer appreciation

### Configuration

```typescript
// Development (Ethereal)
NODE_ENV=development
// Uses Ethereal for testing

// Production
NODE_ENV=production
EMAIL_SERVICE=sendgrid
EMAIL_USER=your_user
EMAIL_PASSWORD=your_password
```

## API Endpoints

### PDF Generation

#### 1. HTML Preview
```
GET /api/invoices/:id/preview?templateId=modern&customizations={...}
```
- Generates HTML preview for browser
- Applies selected template and customizations
- Includes sample watermark for drafts

#### 2. PDF Download
```
GET /api/invoices/:id/pdf?templateId=modern&customizations={...}&paperSize=A4
```
- Generates and returns PDF file
- Sets proper content headers for download
- Caches generated PDFs for performance

#### 3. Email with PDF
```
POST /api/invoices/:id/pdf/email
{
  "templateId": "modern",
  "customizations": {...},
  "emailData": {
    "subject": "Custom Subject",
    "message": "Custom Message",
    "cc": "cc@example.com",
    "bcc": "bcc@example.com"
  }
}
```
- Generates PDF and sends via email
- Attaches PDF to email template
- Updates invoice status to 'sent'

### Template Management

#### 1. Get Available Templates
```
GET /api/invoices/templates
```

#### 2. Get Specific Template
```
GET /api/invoices/templates/:id
```

#### 3. Create Custom Template
```
POST /api/invoices/templates
{
  "name": "Custom Template",
  "category": "modern",
  "description": "Custom description",
  "html": "<!DOCTYPE html>...",
  "customizations": {...}
}
```

#### 4. Update Custom Template
```
PUT /api/invoices/templates/:id
```

#### 5. Delete Custom Template
```
DELETE /api/invoices/templates/:id
```

## Security & Access Control

### Authentication
- JWT-based authentication
- Role-based access control
- Secure token validation

### Invoice Access Control
- Users can only access their own invoices
- Admins can access all invoices
- Status-based operation restrictions

### Rate Limiting
- 100 requests per 15 minutes per IP
- Configurable limits and windows
- Automatic blocking of abusive requests

## Performance Optimizations

### PDF Caching
- Cache generated PDFs for unchanged invoices
- Configurable TTL (Time To Live)
- Memory-efficient storage

### Template Compilation
- Pre-compile templates on service startup
- Cache compiled templates in memory
- Lazy loading for custom templates

### Background Processing
- Asynchronous PDF generation for large files
- Non-blocking email delivery
- Queue-based processing for high volume

### Memory Management
- Efficient buffer handling
- Automatic cleanup of temporary files
- Memory usage monitoring

## Error Handling

### PDF Generation Errors
- Invalid template data
- Missing required fields
- File system errors
- Memory allocation failures

### Email Delivery Errors
- Invalid email addresses
- SMTP connection failures
- Attachment size limits
- Rate limiting by email providers

### Recovery Strategies
- Automatic retry with exponential backoff
- Fallback to alternative templates
- Graceful degradation for non-critical features
- Comprehensive error logging

## Testing

### Unit Tests
- Service method testing
- Template compilation testing
- PDF generation validation
- Email service testing

### Integration Tests
- End-to-end PDF generation
- Email delivery testing
- Template customization testing
- API endpoint validation

### Performance Tests
- PDF generation speed
- Memory usage monitoring
- Concurrent request handling
- Cache effectiveness

## Deployment

### Environment Variables
```bash
# Required
NODE_ENV=production
JWT_SECRET=your_secret
EMAIL_SERVICE=sendgrid
EMAIL_USER=your_user
EMAIL_PASSWORD=your_password

# Optional
PDF_CACHE_ENABLED=true
PDF_CACHE_TTL=3600
TEMPLATE_CACHE_ENABLED=true
RATE_LIMIT_MAX_REQUESTS=100
```

### Production Considerations
- Use production email service (SendGrid, AWS SES)
- Enable PDF and template caching
- Configure proper rate limiting
- Set up monitoring and logging
- Use HTTPS for all endpoints

### Scaling
- Horizontal scaling with load balancers
- Redis for distributed caching
- Queue systems for background processing
- CDN for template assets

## Monitoring & Logging

### Metrics
- PDF generation success rate
- Email delivery success rate
- Template compilation time
- Cache hit rates
- Error rates by type

### Logging
- Structured logging with levels
- Request/response logging
- Error tracking with context
- Performance metrics logging

### Health Checks
- Service availability monitoring
- Database connectivity
- Email service status
- Template service status

## Future Enhancements

### Planned Features
- Advanced template editor
- Template versioning
- Multi-language support
- Advanced customization options
- Template marketplace

### Performance Improvements
- WebAssembly PDF generation
- GPU acceleration for rendering
- Advanced caching strategies
- CDN integration

### Integration Opportunities
- Third-party template providers
- Advanced email marketing platforms
- Payment gateway integrations
- CRM system integrations

## Troubleshooting

### Common Issues

#### PDF Generation Fails
- Check template syntax
- Verify invoice data completeness
- Check file system permissions
- Monitor memory usage

#### Email Delivery Fails
- Verify email service credentials
- Check rate limiting
- Validate email addresses
- Monitor SMTP logs

#### Template Rendering Issues
- Check Handlebars syntax
- Verify helper function definitions
- Validate template data structure
- Check for circular references

### Debug Mode
```bash
NODE_ENV=development
DEBUG=pdf:*,template:*,email:*
LOG_LEVEL=debug
```

## Support

For technical support or questions about the PDF generation system:

1. Check the logs for error details
2. Verify configuration settings
3. Test with sample data
4. Review template syntax
5. Contact the development team

---

*This document is maintained by the development team and should be updated as the system evolves.*
