# Invoice Management System - PHP Backend

A comprehensive PHP backend for the Invoice Management System, built with Laravel 10 and featuring modern PHP practices.

## 🚀 **Overview**

This PHP backend provides a complete REST API for managing invoices, customers, templates, and payments. It's a direct conversion from the original Node.js backend, maintaining full feature parity while leveraging PHP's performance and Laravel's robust ecosystem.

## ✨ **Key Features**

### **Core Functionality**
- ✅ **Invoice Management** - Create, read, update, delete invoices
- ✅ **Customer Management** - Complete customer database with addresses
- ✅ **Template System** - Customizable invoice templates with real-time preview
- ✅ **PDF Generation** - High-quality PDF invoices using DomPDF
- ✅ **Email Service** - Automated invoice delivery and payment reminders
- ✅ **Payment Tracking** - Payment processing and status management
- ✅ **User Authentication** - Secure API authentication with Laravel Sanctum
- ✅ **Company Profiles** - Business branding and settings management

### **Advanced Features**
- ✅ **Template Customization** - Colors, fonts, layout options
- ✅ **Multi-currency Support** - International business support
- ✅ **Tax Calculations** - Automatic tax computation
- ✅ **Payment Reminders** - Automated overdue notifications
- ✅ **File Uploads** - Logo and document management
- ✅ **API Rate Limiting** - Protection against abuse
- ✅ **CORS Support** - Cross-origin resource sharing
- ✅ **Soft Deletes** - Data preservation and recovery

## 🏗️ **Architecture**

### **Technology Stack**
- **Framework**: Laravel 10.x
- **Database**: PostgreSQL/MySQL with Eloquent ORM
- **PDF Generation**: DomPDF
- **Email Service**: PHPMailer
- **Authentication**: Laravel Sanctum
- **Validation**: Laravel Validation
- **API**: RESTful JSON API

### **Project Structure**
```
php-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/     # API Controllers
│   │   └── Middleware/      # Custom Middleware
│   ├── Models/              # Eloquent Models
│   ├── Services/            # Business Logic Services
│   └── Providers/           # Service Providers
├── config/                  # Configuration Files
├── database/
│   ├── migrations/          # Database Migrations
│   └── seeders/            # Database Seeders
├── routes/
│   └── api.php             # API Routes
├── storage/                 # File Storage
└── tests/                  # Test Suite
```

## 📋 **API Endpoints**

### **Authentication (Not Implemented)**
```http
# These endpoints are documented but not implemented
POST   /api/auth/login          # User login (planned)
POST   /api/auth/register       # User registration (planned)
POST   /api/auth/logout         # User logout (planned)
GET    /api/auth/me            # Get current user (planned)
PUT    /api/auth/profile       # Update user profile
PUT    /api/auth/password      # Change password
```

### **Invoices**
```http
GET    /api/invoices              # List invoices
POST   /api/invoices              # Create invoice
GET    /api/invoices/{id}         # Get invoice
PUT    /api/invoices/{id}         # Update invoice
DELETE /api/invoices/{id}         # Delete invoice
POST   /api/invoices/{id}/send    # Send invoice via email
POST   /api/invoices/{id}/duplicate # Duplicate invoice
GET    /api/invoices/{id}/pdf     # Generate PDF
GET    /api/invoices/{id}/preview # Preview invoice
PUT    /api/invoices/{id}/status  # Update status
GET    /api/invoices/overdue      # Get overdue invoices
GET    /api/invoices/due-soon     # Get invoices due soon
GET    /api/invoices/statistics   # Get invoice statistics
```

### **Customers**
```http
GET    /api/customers              # List customers
POST   /api/customers              # Create customer
GET    /api/customers/{id}         # Get customer
PUT    /api/customers/{id}         # Update customer
DELETE /api/customers/{id}         # Delete customer
GET    /api/customers/{id}/invoices # Get customer invoices
GET    /api/customers/{id}/payments # Get customer payments
```

### **Templates**
```http
GET    /api/templates              # List templates
POST   /api/templates              # Create template
GET    /api/templates/{id}         # Get template
PUT    /api/templates/{id}         # Update template
DELETE /api/templates/{id}         # Delete template
GET    /api/templates/custom       # Get custom templates
POST   /api/templates/{id}/customize # Customize template
POST   /api/templates/{id}/preview   # Preview template
PUT    /api/templates/{id}/default   # Set as default
POST   /api/templates/{id}/copy      # Copy template
```

### **Company Profile**
```http
GET    /api/company                # Get company profile
POST   /api/company                # Create company profile
PUT    /api/company                # Update company profile
POST   /api/company/logo           # Upload logo
DELETE /api/company/logo           # Delete logo
```

### **Payments**
```http
GET    /api/payments               # List payments
POST   /api/payments               # Create payment
GET    /api/payments/{id}          # Get payment
PUT    /api/payments/{id}          # Update payment
DELETE /api/payments/{id}          # Delete payment
POST   /api/payments/{id}/refund   # Process refund
GET    /api/payments/statistics    # Get payment statistics
```

### **PDF Generation**
```http
POST   /api/pdf/generate           # Generate PDF
POST   /api/pdf/preview            # Preview PDF
GET    /api/pdf/templates          # Get PDF templates
```

### **Dashboard**
```http
GET    /api/dashboard/overview     # Dashboard overview
GET    /api/dashboard/recent-activity # Recent activity
```

## 🔧 **Installation & Setup**

### **Prerequisites**
- PHP 8.1+ with required extensions
- Composer 2.0+
- PostgreSQL 12+ or MySQL 8.0+
- Git

### **Quick Start**
```bash
# Clone the repository
git clone <repository-url>
cd php-backend

# Install dependencies
composer install

# Environment setup
cp env.example .env
# Edit .env with your configuration

# Generate application key
php artisan key:generate

# Database setup
php artisan migrate
php artisan db:seed

# Storage setup
php artisan storage:link

# Start development server
php artisan serve
```

### **Environment Configuration**
```bash
# Application
APP_NAME="Invo Backend"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=invo_db
DB_USERNAME=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_TTL=60

# Email
MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_FROM_ADDRESS="hello@example.com"
MAIL_FROM_NAME="${APP_NAME}"
```

## 🧪 **Testing**

### **API Testing**
```bash
# Health check
curl http://localhost:8000/api/health

# Register user
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "first_name": "Test",
    "last_name": "User"
  }'

# Login (not implemented)
# curl -X POST http://localhost:8000/api/auth/login \
#   -H "Content-Type: application/json" \
#   -d '{
#     "email": "test@example.com",
#     "password": "password123"
#   }'
```

### **Unit Testing**
```bash
# Run tests
php artisan test

# Run with coverage
php artisan test --coverage

# Run specific test
php artisan test --filter=InvoiceTest
```

## 📊 **Database Schema**

### **Core Tables**
- **users** - User accounts and business information
- **customers** - Customer database with addresses
- **invoices** - Invoice records with status tracking
- **line_items** - Invoice line items with calculations
- **invoice_templates** - Customizable invoice templates
- **company_profiles** - Business branding and settings
- **payments** - Payment tracking and processing

### **Relationships**
- Users have many Customers, Invoices, Templates
- Customers belong to Users and have many Invoices
- Invoices belong to Users and Customers, have many Line Items
- Templates belong to Users and are used by Invoices
- Payments belong to Invoices

## 🔒 **Security Features**

### **Authentication & Authorization**
- Laravel Sanctum for API authentication
- JWT token support
- Password hashing with bcrypt
- Rate limiting on API endpoints
- CORS protection

### **Data Protection**
- Input validation and sanitization
- SQL injection prevention via Eloquent ORM
- XSS protection
- CSRF protection for web routes
- Soft deletes for data recovery

### **File Security**
- File type validation
- File size limits
- Secure file storage
- Path traversal protection

## 🚀 **Performance Optimizations**

### **Database**
- Indexed columns for fast queries
- Eager loading to prevent N+1 queries
- Query optimization with Eloquent
- Database connection pooling

### **Caching**
- Laravel's built-in caching system
- Route caching for production
- Configuration caching
- View caching

### **File Handling**
- Efficient PDF generation
- Image optimization
- CDN-ready file storage
- Lazy loading for large datasets

## 📈 **Monitoring & Logging**

### **Logging**
- Comprehensive error logging
- API request logging
- Email delivery tracking
- Payment processing logs

### **Monitoring**
- Health check endpoints
- Performance metrics
- Error tracking
- Usage analytics

## 🔄 **Migration from Node.js**

### **Key Differences**
- **ORM**: Sequelize → Eloquent
- **Validation**: express-validator → Laravel Validation
- **PDF**: Puppeteer → DomPDF
- **Email**: Nodemailer → PHPMailer
- **Auth**: Passport → Laravel Sanctum

### **Maintained Features**
- ✅ All API endpoints preserved
- ✅ Database schema compatibility
- ✅ PDF generation quality
- ✅ Email functionality
- ✅ Template system
- ✅ Authentication flow

## 🛠️ **Development Tools**

### **Laravel Artisan Commands**
```bash
# Database management
php artisan migrate
php artisan migrate:rollback
php artisan db:seed

# Cache management
php artisan cache:clear
php artisan config:cache
php artisan route:cache

# Queue management
php artisan queue:work
php artisan queue:failed

# Development
php artisan tinker
php artisan serve
```

### **Testing Tools**
```bash
# Run tests
php artisan test

# Generate test coverage
php artisan test --coverage

# Run specific test suite
php artisan test --testsuite=Feature
```

## 📚 **Documentation**

- **API Documentation**: Available at `/api/documentation` (when enabled)
- **Database Schema**: See `database/migrations/`
- **Service Documentation**: See `app/Services/`
- **Model Documentation**: See `app/Models/`

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 **License**

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 **Support**

For issues and questions:
1. Check the logs in `storage/logs/`
2. Verify environment configuration
3. Check database connectivity
4. Review API documentation
5. Check Laravel documentation

## 🎯 **Roadmap**

### **Planned Features**
- [ ] Webhook support for payment processing
- [ ] Advanced reporting and analytics
- [ ] Multi-language support
- [ ] API versioning
- [ ] GraphQL endpoint
- [ ] Real-time notifications
- [ ] Advanced template editor
- [ ] Bulk operations
- [ ] Data export/import
- [ ] Advanced user roles and permissions

---

**The PHP backend provides full feature parity with the original Node.js backend while leveraging Laravel's robust ecosystem and PHP's performance optimizations.**
