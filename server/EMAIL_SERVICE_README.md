# 📧 Email Delivery & Reminder System

This document describes the comprehensive email delivery and reminder system integrated into the Invo application.

## 🚀 Features

### ✅ Invoice Email Delivery
- **PDF Generation**: Automatically generates professional PDF invoices from HTML templates
- **Email Sending**: Sends invoices with PDF attachments via SMTP
- **Status Updates**: Automatically updates invoice status to 'Sent' when email is delivered
- **Company Branding**: Customizable company information in emails

### ✅ Automated Reminder System
- **Scheduled Reminders**: Uses node-cron for automated reminder scheduling
- **Multiple Reminder Types**:
  - **Due Soon**: 3 days before due date
  - **Due Today**: On the due date
  - **Overdue**: 7 days after due date
- **Duplicate Prevention**: Tracks sent reminders to avoid duplicates
- **Status Management**: Automatically updates invoice status to 'Overdue'

### ✅ Email Templates
- **Dynamic Placeholders**: Supports variables like `{invoiceNumber}`, `{customerName}`, `{amount}`, etc.
- **Professional Design**: Beautiful, responsive HTML email templates
- **PDF Generation**: High-quality PDF invoices with proper styling

## 🛠️ Installation & Setup

### 1. Install Dependencies
```bash
npm install puppeteer node-cron
```

### 2. Environment Configuration
Add the following variables to your `.env` file:

```env
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Company Information
COMPANY_NAME=Your Company Name
COMPANY_ADDRESS=123 Business St, City, State 12345
COMPANY_EMAIL=billing@yourcompany.com
COMPANY_PHONE=+1 (555) 123-4567

# Client URL for Payment Links
CLIENT_URL=http://localhost:3000

# Timezone for Cron Jobs
TZ=America/New_York
```

### 3. Gmail App Password Setup
For Gmail, you'll need to create an App Password:

1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Generate an App Password for "Mail"
4. Use this password in `SMTP_PASS`

## 📋 API Endpoints

### Invoice Email Sending

#### `POST /api/invoices/:id/send`
Send an invoice via email.

**Request Body:**
```json
{
  "companyInfo": {
    "name": "Your Company Name",
    "address": "123 Business St, City, State",
    "email": "billing@yourcompany.com",
    "phone": "+1 (555) 123-4567"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice sent successfully via email",
  "data": {
    "invoiceId": 123,
    "invoiceNumber": "INV-123456",
    "customerEmail": "customer@example.com",
    "status": "Sent",
    "sentAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Email Management

#### `GET /api/email/reminders/stats`
Get reminder system statistics.

#### `GET /api/email/reminders/health`
Health check for the reminder service.

#### `POST /api/email/send-reminder`
Send a manual reminder email.

**Request Body:**
```json
{
  "invoiceId": 123,
  "reminderType": "due_soon",
  "companyInfo": {
    "name": "Your Company Name"
  }
}
```

#### `PUT /api/email/company-info`
Update company information for emails.

#### `PUT /api/email/reminder-schedules`
Update reminder schedules.

#### `GET /api/email/test`
Test email configuration.

#### `GET /api/email/templates`
Get available email templates.

## ⏰ Reminder Scheduling

### Default Schedule
The system runs reminder checks daily at 9:00 AM:

```javascript
const REMINDER_SCHEDULES = {
  due_soon: {
    cron: '0 9 * * *',        // Daily at 9:00 AM
    daysOffset: 3,            // 3 days before due date
    description: 'Due Soon Reminder'
  },
  due_today: {
    cron: '0 9 * * *',        // Daily at 9:00 AM
    daysOffset: 0,            // On due date
    description: 'Due Today Reminder'
  },
  overdue: {
    cron: '0 9 * * *',        // Daily at 9:00 AM
    daysOffset: 7,            // 7 days after due date
    description: 'Overdue Reminder'
  }
};
```

### Customizing Schedules
You can customize schedules via the API or by updating the `REMINDER_SCHEDULES` object in `reminderService.js`.

**Cron Format Examples:**
- `0 9 * * *` - Daily at 9:00 AM
- `0 */6 * * *` - Every 6 hours
- `0 9 * * 1-5` - Weekdays at 9:00 AM
- `0 9 1,15 * *` - 1st and 15th of month at 9:00 AM

## 📧 Email Templates

### Invoice Email Template
The invoice email includes:
- Professional HTML formatting
- Company branding
- Invoice details and line items
- PDF attachment
- Payment button/link

### Reminder Email Templates
Different reminder types have customized:
- Subject lines
- Message content
- Urgency indicators
- Call-to-action text

### Template Variables
Available dynamic placeholders:
- `{invoiceNumber}` - Invoice number
- `{customerName}` - Customer name
- `{amount}` - Invoice total
- `{dueDate}` - Due date
- `{companyName}` - Company name
- `{daysOverdue}` - Days overdue (for overdue reminders)

## 🔧 Configuration

### Company Information
Update company details via environment variables or API:

```env
COMPANY_NAME=Your Company Name
COMPANY_ADDRESS=123 Business St, City, State 12345
COMPANY_EMAIL=billing@yourcompany.com
COMPANY_PHONE=+1 (555) 123-4567
```

### SMTP Settings
Configure your email provider:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Timezone
Set timezone for cron jobs:

```env
TZ=America/New_York
```

## 📊 Monitoring & Logging

### Console Logs
The system provides detailed logging:
- ✅ Success messages
- ❌ Error messages
- 🔄 Process updates
- ⏰ Schedule information

### Health Checks
Monitor system health via:
- `/api/email/reminders/health`
- `/api/email/test`

### Statistics
Track reminder performance via:
- `/api/email/reminders/stats`

## 🚨 Troubleshooting

### Common Issues

#### 1. PDF Generation Fails
- Ensure Puppeteer is properly installed
- Check system memory availability
- Verify HTML template syntax

#### 2. Emails Not Sending
- Verify SMTP credentials
- Check firewall/network settings
- Test with `/api/email/test` endpoint

#### 3. Reminders Not Running
- Check cron job initialization
- Verify timezone settings
- Check console for error messages

#### 4. Duplicate Reminders
- System tracks sent reminders to prevent duplicates
- Reminders older than 30 days are automatically cleaned up

### Debug Mode
Enable detailed logging by setting:
```env
NODE_ENV=development
```

## 🔒 Security Considerations

### Authentication
- All email endpoints require JWT authentication
- User must be logged in to send emails

### Rate Limiting
- Consider implementing rate limiting for email endpoints
- Monitor email sending frequency

### Data Privacy
- Emails contain sensitive invoice information
- Ensure proper access controls
- Log email activities for audit purposes

## 📈 Performance Optimization

### PDF Generation
- Puppeteer runs in headless mode
- PDFs are generated on-demand
- Consider caching for frequently accessed invoices

### Email Queuing
- Current implementation sends emails synchronously
- Consider implementing a queue system for high-volume scenarios

### Database Queries
- Reminder queries are optimized with proper indexes
- Uses Sequelize transactions for data consistency

## 🔮 Future Enhancements

### Planned Features
- Email template customization UI
- Advanced scheduling options
- Email analytics and tracking
- Bulk email operations
- Email signature management

### Integration Possibilities
- Webhook notifications
- Slack/Discord integration
- SMS reminders
- Payment gateway integration

## 📚 Additional Resources

### Documentation
- [Node-Cron Documentation](https://github.com/node-cron/node-cron)
- [Puppeteer Documentation](https://pptr.dev/)
- [Nodemailer Documentation](https://nodemailer.com/)

### Examples
- See `server/services/emailService.js` for email templates
- See `server/services/reminderService.js` for scheduling logic
- See `server/routes/email.js` for API implementation

---

**Need Help?** Check the console logs for detailed error messages and ensure all environment variables are properly configured.
