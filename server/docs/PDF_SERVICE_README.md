# PDF Generation Service

A professional PDF generation system for invoices using Puppeteer and Handlebars templates.

## Features

- **High-Quality PDF Generation**: Uses Puppeteer for professional-grade PDF output
- **Template Engine**: Handlebars-based templating system with customization options
- **Built-in Templates**: Modern, Classic, and Minimal invoice templates
- **Custom Templates**: Create and manage your own invoice templates
- **Multiple Formats**: Support for A4, Letter, and Legal paper sizes
- **Quality Options**: Draft, Standard, and High-quality output settings
- **Watermark Support**: Add watermarks for draft invoices
- **Responsive Design**: Templates work on both screen and print
- **Internationalization**: Support for multiple currencies and date formats

## Architecture

```
PDFGenerationService
├── Template Management
│   ├── Built-in Templates (Modern, Classic, Minimal)
│   ├── Custom Template Creation
│   └── Template Storage & Retrieval
├── PDF Generation Engine
│   ├── Puppeteer Browser Management
│   ├── HTML to PDF Conversion
│   └── Quality & Format Options
├── Handlebars Integration
│   ├── Template Compilation
│   ├── Helper Functions
│   └── Data Binding
└── API Integration
    ├── RESTful Endpoints
    ├── Authentication & Authorization
    └── Error Handling
```

## Installation

### Prerequisites

- Node.js 18+ 
- npm 8+

### Dependencies

```bash
npm install puppeteer handlebars @types/puppeteer date-fns
npm install --save-dev @types/handlebars
```

## Quick Start

### 1. Basic Usage

```typescript
import PDFGenerationService from './services/PDFGenerationService';

// Initialize the service
await PDFGenerationService.initialize();

// Generate PDF
const result = await PDFGenerationService.generateInvoicePDF({
  templateName: 'modern',
  data: invoiceData,
  format: 'A4',
  quality: 'standard'
});

if (result.success) {
  // result.pdfBuffer contains the PDF data
  console.log(`PDF generated: ${result.metadata?.size} bytes`);
} else {
  console.error(`PDF generation failed: ${result.error}`);
}
```

### 2. API Endpoints

```typescript
// Get available templates
GET /api/pdf/templates

// Generate PDF invoice
POST /api/pdf/generate
{
  "templateName": "modern",
  "customization": {
    "primaryColor": "#2563eb",
    "secondaryColor": "#64748b"
  },
  "format": "A4",
  "quality": "standard",
  "includeWatermark": false
}

// Get HTML preview
POST /api/pdf/preview
{
  "templateName": "modern",
  "customization": { ... }
}

// Save custom template
POST /api/pdf/templates
{
  "name": "My Template",
  "html": "<html>...</html>",
  "css": "body { ... }",
  "metadata": { ... }
}

// Delete custom template
DELETE /api/pdf/templates/:id
```

## Templates

### Built-in Templates

#### 1. Modern Template
- **Style**: Clean, contemporary design with gradient headers
- **Typography**: Inter font family
- **Features**: Responsive grid layout, color-coded status indicators
- **Best for**: Tech companies, startups, modern businesses

#### 2. Classic Template
- **Style**: Traditional business layout with formal styling
- **Typography**: Times New Roman serif font
- **Features**: Formal borders, professional table styling
- **Best for**: Law firms, accounting firms, traditional businesses

#### 3. Minimal Template
- **Style**: Clean, minimalist design with plenty of white space
- **Typography**: Inter font family
- **Features**: Centered header layout, subtle borders
- **Best for**: Design agencies, creative businesses, clean aesthetics

### Custom Templates

Create your own templates using HTML and CSS:

```html
<!-- template.html -->
<!DOCTYPE html>
<html>
<head>
    <title>Invoice {{invoiceNumber}}</title>
    <style>{{css}}</style>
</head>
<body>
    <h1>{{companyName}}</h1>
    <h2>Invoice #{{invoiceNumber}}</h2>
    <p>Bill To: {{customerName}}</p>
    <!-- Add your custom HTML structure -->
</body>
</html>
```

```css
/* styles.css */
body {
    font-family: Arial, sans-serif;
    margin: 20px;
}

h1 {
    color: #333;
    border-bottom: 2px solid #0066cc;
}
```

## Configuration

### Environment Variables

```bash
# PDF Service Configuration
PDF_SERVICE_ENABLED=true
PDF_TEMPLATE_PATH=./templates
PDF_CUSTOM_TEMPLATE_PATH=./templates/custom
PDF_BROWSER_ARGS="--no-sandbox --disable-setuid-sandbox"
```

### Service Options

```typescript
interface PDFGenerationOptions {
  templateName: string;           // Template to use
  data: InvoicePDFData;          // Invoice data
  customization?: {               // Optional customization
    primaryColor?: string;
    secondaryColor?: string;
    customCSS?: string;
    showTaxNumber?: boolean;
    showPaymentTerms?: boolean;
  };
  format?: 'A4' | 'Letter';      // Paper format
  quality?: 'draft' | 'standard' | 'high';
  includeWatermark?: boolean;    // Add watermark for drafts
  outputPath?: string;           // Save to file
}
```

## Data Structure

### Invoice PDF Data

```typescript
interface InvoicePDFData {
  invoice: InvoiceAttributes;     // Invoice information
  customer: CustomerAttributes;   // Customer details
  company: CompanyProfile;        // Company information
  lineItems: InvoiceItemAttributes[]; // Line items
  calculations: InvoiceCalculations;  // Financial calculations
}
```

### Company Profile

```typescript
interface CompanyProfile {
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  taxNumber?: string;
  paymentTerms?: string;
}
```

## Handlebars Helpers

The service provides several built-in Handlebars helpers:

### Date Formatting
```handlebars
{{formatDate issueDate 'MMM dd, yyyy'}}
```

### Currency Formatting
```handlebars
{{formatCurrency total 'USD'}}
```

### Number Formatting
```handlebars
{{formatNumber quantity 3}}
```

### Conditional Logic
```handlebars
{{#ifEquals status 'paid'}}
  <span class="paid">Paid</span>
{{else}}
  <span class="unpaid">Unpaid</span>
{{/ifEquals}}
```

### Math Operations
```handlebars
{{add subtotal taxAmount}}
{{multiply quantity unitPrice}}
```

### Array Iteration with Index
```handlebars
{{#eachWithIndex lineItems}}
  <tr>
    <td>{{index}}</td>
    <td>{{description}}</td>
    <td>{{formatCurrency amount}}</td>
  </tr>
{{/eachWithIndex}}
```

## Performance & Optimization

### Browser Management
- **Single Browser Instance**: Reuses browser instance across requests
- **Page Pooling**: Efficient page management for concurrent requests
- **Memory Optimization**: Proper cleanup of resources

### Template Caching
- **Template Loading**: Loads templates once at startup
- **Compilation Caching**: Caches compiled Handlebars templates
- **File System**: Efficient template storage and retrieval

### PDF Generation
- **Async Processing**: Non-blocking PDF generation
- **Quality Options**: Choose between speed and quality
- **Format Optimization**: Optimized for different paper sizes

## Error Handling

### Common Errors

1. **Template Not Found**
   ```typescript
   {
     success: false,
     error: "Template 'nonexistent' not found"
   }
   ```

2. **Invalid Data**
   ```typescript
   {
     success: false,
     error: "Invoice, customer, and company data are required"
   }
   ```

3. **Browser Initialization Failed**
   ```typescript
   {
     success: false,
     error: "Browser not initialized"
   }
   ```

### Error Recovery

```typescript
try {
  const result = await PDFGenerationService.generateInvoicePDF(options);
  if (result.success) {
    // Handle success
  } else {
    // Handle error
    console.error(`PDF generation failed: ${result.error}`);
  }
} catch (error) {
  // Handle unexpected errors
  console.error('Unexpected error:', error);
}
```

## Testing

### Run Tests
```bash
npm test -- --testPathPattern=pdfGenerationService
```

### Test Coverage
```bash
npm run test:coverage -- --testPathPattern=pdfGenerationService
```

### Demo Script
```bash
node scripts/demo-pdf.js
```

## Troubleshooting

### Common Issues

1. **Puppeteer Installation**
   ```bash
   # If you encounter issues with Puppeteer
   npm install puppeteer --unsafe-perm=true
   ```

2. **Browser Launch Failures**
   ```bash
   # Add these environment variables
   export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
   export PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome
   ```

3. **Memory Issues**
   ```bash
   # Increase Node.js memory limit
   node --max-old-space-size=4096 scripts/demo-pdf.js
   ```

### Debug Mode

Enable debug logging:

```typescript
// Set environment variable
process.env.DEBUG = 'pdf-service:*';

// Or enable in code
console.log('PDF Service Debug Mode Enabled');
```

## Security Considerations

1. **Input Validation**: All template inputs are validated
2. **File System Access**: Restricted to template directories
3. **Browser Sandboxing**: Puppeteer runs in sandboxed environment
4. **Authentication**: All API endpoints require authentication
5. **Authorization**: Invoice access validation middleware

## Deployment

### Docker

```dockerfile
FROM node:18-alpine

# Install Chromium dependencies
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Set Puppeteer environment variables
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Copy application
COPY . .
RUN npm install

EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables

```bash
# Production settings
NODE_ENV=production
PDF_SERVICE_ENABLED=true
PDF_BROWSER_ARGS="--no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage"
```

## API Reference

### PDFGenerationService

#### Methods

- `initialize()`: Initialize the service and browser
- `generateInvoicePDF(options)`: Generate PDF invoice
- `getHTMLPreview(options)`: Get HTML preview
- `getAvailableTemplates()`: Get all available templates
- `saveCustomTemplate(name, html, css, metadata)`: Save custom template
- `deleteCustomTemplate(id)`: Delete custom template
- `closeBrowser()`: Close browser instance

#### Events

- `initialized`: Service initialization complete
- `templateLoaded`: Template loaded successfully
- `pdfGenerated`: PDF generation complete
- `error`: Error occurred during operation

## Contributing

### Adding New Templates

1. Create template directory in `templates/built-in/`
2. Add `template.html`, `styles.css`, and `metadata.json`
3. Update template loading logic
4. Add tests for new template
5. Update documentation

### Template Guidelines

- Use semantic HTML structure
- Include print media queries
- Support customization options
- Follow accessibility guidelines
- Test across different browsers

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section
2. Review error logs
3. Test with demo script
4. Create issue with detailed error information

## Changelog

### v1.0.0
- Initial release
- Built-in templates (Modern, Classic, Minimal)
- Custom template support
- Puppeteer integration
- Handlebars templating engine
- API endpoints for PDF generation
- Comprehensive testing suite
