# Invoice System Setup Guide

## Quick Start

This guide will help you get the invoice management system up and running with PDF generation, template system, and email functionality.

## Prerequisites

- Node.js 18+ and npm 8+
- PostgreSQL 12+
- Git

## Installation

### 1. Clone and Install Dependencies

```bash
cd server
npm install
```

### 2. Environment Configuration

Create a `.env` file in the server directory:

```bash
# Copy example file
cp .env.example .env

# Edit with your values
nano .env
```

**Required Environment Variables:**

```bash
# Server
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=invo_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_DIALECT=postgres

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Email (Development)
EMAIL_SERVICE=ethereal
# For production, use: EMAIL_SERVICE=sendgrid
```

### 3. Database Setup

```bash
# Create database
createdb invo_db

# Run migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 4. Build and Start

```bash
# Build TypeScript
npm run build

# Start development server
npm run dev

# Or start production
npm start
```

## Features Available

### ✅ PDF Generation
- High-quality PDF invoices (300 DPI)
- Multiple paper sizes (A4, Letter, Legal)
- Template-based generation
- Automatic watermarking for drafts

### ✅ Template System
- 3 built-in templates (Modern, Classic, Minimal)
- Handlebars-based templating
- Custom template creation
- Real-time customization

### ✅ Email Service
- Invoice delivery emails
- Payment reminders
- Payment confirmations
- PDF attachments
- Development (Ethereal) and production support

### ✅ API Endpoints
- Invoice CRUD operations
- PDF generation and preview
- Email delivery
- Template management

## Testing the System

### 1. Health Check

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "database": "connected",
    "templateService": "initialized",
    "emailService": "initialized"
  }
}
```

### 2. Get Available Templates

```bash
curl http://localhost:3001/api/invoices/templates
```

### 3. Test PDF Generation

```bash
# Generate HTML preview
curl "http://localhost:3001/api/invoices/1/preview?templateId=modern"

# Generate PDF (requires authentication)
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     "http://localhost:3001/api/invoices/1/pdf?templateId=modern&paperSize=A4"
```

## Development Workflow

### 1. Code Changes

```bash
# Watch for changes and rebuild
npm run build:watch

# In another terminal, run dev server
npm run dev
```

### 2. Database Changes

```bash
# Create new migration
npx sequelize-cli migration:generate --name add-new-field

# Run migrations
npm run db:migrate

# Undo last migration
npm run db:migrate:undo
```

### 3. Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Verify connection details in .env
# Test connection manually
psql -h localhost -U postgres -d invo_db
```

#### 2. Template Service Not Initialized
```bash
# Check template files exist
ls -la src/templates/

# Check logs for template loading errors
npm run dev
```

#### 3. Email Service Issues
```bash
# Development: Check Ethereal setup
# Production: Verify SendGrid/AWS SES credentials

# Test email service
curl -X POST http://localhost:3001/api/test-email
```

#### 4. PDF Generation Fails
```bash
# Check invoice data completeness
# Verify template syntax
# Check file permissions for output directory
```

### Debug Mode

```bash
# Enable debug logging
DEBUG=pdf:*,template:*,email:*
LOG_LEVEL=debug
npm run dev
```

## Production Deployment

### 1. Environment Variables

```bash
NODE_ENV=production
JWT_SECRET=your_production_secret
EMAIL_SERVICE=sendgrid
EMAIL_USER=your_sendgrid_user
EMAIL_PASSWORD=your_sendgrid_password
```

### 2. Build and Deploy

```bash
npm run build
npm start
```

### 3. Process Management

```bash
# Using PM2
npm install -g pm2
pm2 start dist/server.js --name "invo-server"

# Using Docker
docker build -t invo-server .
docker run -p 3001:3001 invo-server
```

## API Documentation

### Authentication

All API endpoints require JWT authentication:

```bash
Authorization: Bearer YOUR_JWT_TOKEN
```

### Rate Limiting

- 100 requests per 15 minutes per IP
- Configurable via environment variables

### Error Responses

```json
{
  "error": "Error message",
  "status": 400
}
```

## Support

For issues and questions:

1. Check the logs for error details
2. Verify configuration settings
3. Test with sample data
4. Review the comprehensive README
5. Contact the development team

---

*Happy invoicing! 🚀*
