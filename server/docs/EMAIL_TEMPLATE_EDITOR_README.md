# Email Template Editor & Customization System

## Overview

The Email Template Editor & Customization System provides a professional, user-friendly interface for creating, editing, and managing email templates. This system includes a rich text editor, variable management, real-time preview, validation, and comprehensive template management features.

## Features

### 🎨 Professional Template Editor
- **Rich Text Editing**: WYSIWYG editor with HTML formatting tools
- **Code View**: Switch between visual and HTML code editing
- **Variable Insertion**: Easy insertion of dynamic content variables
- **Real-time Preview**: Live preview with sample data
- **Mobile Responsiveness Checker**: Preview templates on different devices

### 🔧 Advanced Customization
- **HTML/CSS Support**: Full HTML and CSS editing capabilities
- **Image Management**: Upload and manage images within templates
- **Color Picker**: Professional color selection tools
- **Font Selection**: Multiple font options for typography
- **Template Variables**: Dynamic content insertion with autocomplete

### ✅ Robust Validation
- **HTML/CSS Validation**: Ensures proper markup and styling
- **Spam Score Checking**: Analyzes content for spam indicators
- **Email Client Compatibility**: Tests across major email clients
- **Accessibility Compliance**: WCAG guidelines adherence
- **Link Validation**: Checks all links for validity
- **Image Optimization**: Suggests image improvements

### 🚀 Performance Features
- **Template Caching**: Fast template loading and rendering
- **A/B Testing**: Test different template versions
- **Performance Analytics**: Track template effectiveness
- **Usage Tracking**: Monitor template usage patterns
- **Automatic Backup**: Version history and backup management

## Architecture

### Backend Components

#### EmailTemplateService
```typescript
export class EmailTemplateService {
  // Template compilation and processing
  static async compileTemplate(template: EmailTemplate, variables: TemplateVariables): Promise<CompiledTemplate>
  
  // Validation and quality checks
  static async validateTemplate(htmlContent: string, textContent: string): Promise<ValidationResult>
  
  // Variable management
  static async extractVariablesFromContent(content: string): Promise<string[]>
  static async getAvailableVariables(): Promise<TemplateVariable[]>
  
  // Template operations
  static async duplicateTemplate(templateId: number): Promise<EmailTemplate>
  static async exportTemplate(templateId: number): Promise<TemplateExport>
  static async importTemplate(templateData: TemplateExport, userId: number): Promise<EmailTemplate>
  
  // Analytics and performance
  static async getTemplatePerformance(templateId: number): Promise<TemplateAnalytics>
}
```

#### EmailValidator
```typescript
export class EmailValidator {
  // HTML validation
  static validateHTML(htmlContent: string): ValidationResult
  
  // Variable validation
  static validateVariables(content: string, availableVars: string[]): ValidationResult
  
  // Accessibility checking
  static checkAccessibility(htmlContent: string): AccessibilityScore
  
  // Client compatibility testing
  static testClientCompatibility(htmlContent: string): ClientCompatibility
  
  // Spam score calculation
  static getSpamScore(htmlContent: string): number
}
```

### Frontend Components

#### EmailTemplateEditor
- Main editor interface with tabs for HTML and text content
- Rich text formatting toolbar
- Variable insertion panel
- Real-time validation feedback
- Auto-save functionality

#### VariableInserter
- Categorized variable display (Customer, Invoice, Company, System)
- Search and filter functionality
- Expandable/collapsible categories
- Click-to-insert functionality

#### EmailPreview
- Desktop and mobile preview modes
- Sample data rendering
- Validation score display
- Accessibility and compatibility indicators

#### TemplateLibrary
- Template listing with search and filters
- CRUD operations (Create, Read, Update, Delete)
- Import/export functionality
- Performance analytics display

## API Endpoints

### Template Management
```
GET    /api/email/templates              - List all templates
POST   /api/email/templates              - Create new template
GET    /api/email/templates/:id          - Get template by ID
PUT    /api/email/templates/:id          - Update template
DELETE /api/email/templates/:id          - Delete template
```

### Template Operations
```
POST   /api/email/templates/validate     - Validate template content
POST   /api/email/templates/preview      - Generate preview with data
POST   /api/email/templates/test         - Send test email
GET    /api/email/templates/:id/variables - Get template variables
```

### Template Analytics
```
GET    /api/email/templates/:id/performance - Get performance metrics
GET    /api/email/templates/:id/versions   - Get version history
GET    /api/email/templates/analytics      - Get overall analytics
```

## Template Variables

### Customer Variables
- `{customer.name}` - Customer full name
- `{customer.company}` - Company name
- `{customer.email}` - Email address
- `{customer.phone}` - Phone number
- `{customer.address}` - Full address

### Invoice Variables
- `{invoice.number}` - Invoice number
- `{invoice.date}` - Issue date
- `{invoice.dueDate}` - Due date
- `{invoice.total}` - Total amount
- `{invoice.amountDue}` - Amount due
- `{invoice.currency}` - Currency code
- `{invoice.notes}` - Invoice notes

### Company Variables
- `{company.name}` - Your company name
- `{company.email}` - Company email
- `{company.phone}` - Company phone
- `{company.website}` - Company website
- `{company.address}` - Company address
- `{company.logo}` - Company logo URL
- `{company.primaryColor}` - Brand color

### System Variables
- `{paymentLink}` - Direct payment link
- `{invoiceLink}` - Invoice viewing link
- `{unsubscribeLink}` - Unsubscribe link
- `{currentDate}` - Current date
- `{currentYear}` - Current year

## Built-in Templates

### Professional Invoice Template
A modern, responsive template designed for professional invoice delivery with:
- Clean, modern design
- Responsive layout for all devices
- Professional typography
- Clear call-to-action buttons
- Brand customization options

## Validation Features

### HTML/CSS Validation
- Proper HTML structure verification
- CSS syntax checking
- Responsive design validation
- Cross-browser compatibility

### Spam Score Analysis
- Content analysis for spam indicators
- Link density checking
- Image-to-text ratio analysis
- Suspicious keyword detection

### Email Client Compatibility
- Gmail compatibility testing
- Outlook rendering verification
- Apple Mail support
- Mobile email client testing

### Accessibility Compliance
- WCAG 2.1 AA compliance checking
- Color contrast verification
- Alt text validation
- Keyboard navigation support

## Performance Features

### Template Caching
- Redis-based caching for fast template loading
- Template compilation caching
- Variable resolution caching
- Performance optimization

### A/B Testing
- Template version comparison
- Performance metrics tracking
- Statistical significance analysis
- Winner selection algorithms

### Analytics Dashboard
- Template usage statistics
- Performance metrics
- User engagement tracking
- Conversion rate analysis

## Usage Examples

### Creating a New Template
```typescript
// Using the EmailTemplateService
const newTemplate = await EmailTemplateService.createTemplate({
  name: 'Welcome Email',
  type: 'welcome',
  subject: 'Welcome to {company.name}!',
  htmlBody: '<h1>Welcome {customer.name}!</h1>',
  textBody: 'Welcome {customer.name}!',
  availableVariables: ['customer.name', 'company.name'],
  isActive: true
});
```

### Validating Template Content
```typescript
// Validate HTML and text content
const validation = await EmailTemplateService.validateTemplate(
  htmlContent,
  textContent
);

if (validation.isValid) {
  console.log('Template is valid!');
} else {
  console.log('Validation errors:', validation.errors);
  console.log('Warnings:', validation.warnings);
}
```

### Compiling Template with Variables
```typescript
// Compile template with sample data
const compiled = await EmailTemplateService.compileTemplate(template, {
  customer: { name: 'John Doe' },
  company: { name: 'Acme Corp' }
});

console.log('Compiled HTML:', compiled.html);
console.log('Compiled Text:', compiled.text);
```

## Configuration

### Environment Variables
```bash
# Email service configuration
EMAIL_SERVICE_PROVIDER=sendgrid
SENDGRID_API_KEY=your_sendgrid_api_key
EMAIL_FROM_ADDRESS=noreply@yourcompany.com

# Template validation settings
TEMPLATE_VALIDATION_ENABLED=true
SPAM_SCORE_THRESHOLD=5.0
ACCESSIBILITY_CHECKING_ENABLED=true

# Performance settings
TEMPLATE_CACHING_ENABLED=true
REDIS_URL=redis://localhost:6379
CACHE_TTL=3600
```

### Database Schema
```sql
-- Email Templates table
CREATE TABLE email_templates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  subject TEXT NOT NULL,
  html_body LONGTEXT NOT NULL,
  text_body LONGTEXT NOT NULL,
  available_variables JSON,
  is_default BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_type (type),
  INDEX idx_user_id (user_id),
  INDEX idx_is_active (is_active)
);

-- Template Analytics table
CREATE TABLE template_analytics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  template_id INT NOT NULL,
  total_sent INT DEFAULT 0,
  total_delivered INT DEFAULT 0,
  total_opened INT DEFAULT 0,
  total_clicked INT DEFAULT 0,
  open_rate DECIMAL(5,2),
  click_rate DECIMAL(5,2),
  delivery_rate DECIMAL(5,2),
  last_used TIMESTAMP NULL,
  performance ENUM('good', 'average', 'poor'),
  
  FOREIGN KEY (template_id) REFERENCES email_templates(id) ON DELETE CASCADE,
  INDEX idx_template_id (template_id),
  INDEX idx_performance (performance)
);
```

## Security Considerations

### Input Validation
- HTML content sanitization
- XSS prevention
- SQL injection protection
- File upload security

### Access Control
- User authentication required
- Template ownership verification
- Role-based permissions
- API rate limiting

### Data Protection
- Sensitive data encryption
- Audit logging
- GDPR compliance
- Data retention policies

## Testing

### Unit Tests
```bash
# Run template service tests
npm test -- --grep "EmailTemplateService"

# Run validation tests
npm test -- --grep "EmailValidator"

# Run all email-related tests
npm test -- --grep "email"
```

### Integration Tests
```bash
# Test template API endpoints
npm run test:integration -- --grep "email-templates"

# Test validation endpoints
npm run test:integration -- --grep "template-validation"
```

### Performance Tests
```bash
# Load testing for template compilation
npm run test:performance -- --grep "template-compilation"

# Cache performance testing
npm run test:performance -- --grep "template-caching"
```

## Deployment

### Docker Configuration
```dockerfile
# Email Template Service Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  email-template-service:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
      - postgres
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
  
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: invo
      POSTGRES_USER: invo_user
      POSTGRES_PASSWORD: invo_password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## Monitoring & Logging

### Health Checks
```typescript
// Health check endpoint
app.get('/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: await checkDatabaseConnection(),
      redis: await checkRedisConnection(),
      emailService: await checkEmailService()
    }
  };
  
  res.json(health);
});
```

### Logging
```typescript
// Structured logging for templates
logger.info('Template created', {
  templateId: template.id,
  templateName: template.name,
  userId: template.userId,
  timestamp: new Date().toISOString()
});
```

### Metrics
```typescript
// Template performance metrics
const metrics = {
  templateCompilationTime: Date.now() - startTime,
  templateSize: htmlContent.length,
  variableCount: availableVariables.length,
  validationScore: validation.score
};

// Send to monitoring service
monitoringService.recordMetrics('template_operations', metrics);
```

## Troubleshooting

### Common Issues

#### Template Not Rendering
- Check HTML syntax validity
- Verify variable syntax
- Check template compilation logs
- Validate template data structure

#### Validation Errors
- Review HTML structure
- Check for undefined variables
- Verify accessibility compliance
- Review spam score analysis

#### Performance Issues
- Check Redis connection
- Monitor template cache hit rates
- Review database query performance
- Analyze template compilation times

### Debug Mode
```bash
# Enable debug logging
DEBUG=email-templates:* npm start

# Enable validation debugging
DEBUG=email-validation:* npm start

# Enable performance debugging
DEBUG=template-performance:* npm start
```

## Future Enhancements

### Planned Features
- **AI-Powered Content Suggestions**: Smart content recommendations
- **Advanced Analytics**: Machine learning insights
- **Template Marketplace**: Share and discover templates
- **Multi-language Support**: Internationalization features
- **Advanced A/B Testing**: Statistical significance testing

### Integration Opportunities
- **CRM Systems**: Salesforce, HubSpot integration
- **Marketing Platforms**: Mailchimp, Constant Contact
- **Analytics Tools**: Google Analytics, Mixpanel
- **Design Tools**: Figma, Canva integration

## Support & Documentation

### Getting Help
- Check the troubleshooting section
- Review API documentation
- Check system logs
- Contact development team

### Contributing
- Follow coding standards
- Write comprehensive tests
- Update documentation
- Submit pull requests

### Resources
- [Email Template Best Practices](https://example.com/best-practices)
- [HTML Email Guidelines](https://example.com/html-guidelines)
- [Accessibility Standards](https://example.com/accessibility)
- [Performance Optimization](https://example.com/performance)

---

This system provides a comprehensive solution for email template management, combining professional editing tools with robust validation and performance features. It's designed to be scalable, secure, and user-friendly for both developers and end users.
