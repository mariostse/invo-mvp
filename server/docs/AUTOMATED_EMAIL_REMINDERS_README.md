# Automated Email Reminders System

A comprehensive, intelligent email reminder system for overdue invoices with configurable schedules, escalation logic, and detailed analytics.

## 🚀 Features

### Core Functionality
- **Automated Reminder Scheduling**: Set up reminders before, on, and after invoice due dates
- **Smart Escalation**: Automatic escalation to managers for high-value overdue invoices
- **Customer Preferences**: Respect customer communication preferences and payment history
- **Business Logic**: Skip reminders for payment arrangements, pause during disputes
- **Background Processing**: Automated daily processing using cron jobs and Bull queue

### Reminder Types
- **Before Due Date**: Friendly reminders (e.g., 7 days, 3 days, 1 day before)
- **On Due Date**: Due date notifications
- **After Due Date**: Escalating reminders (e.g., 7 days, 14 days, 30 days after)
- **Final Notice**: Urgent collection notices
- **Escalation**: Manager notifications for critical overdue invoices

### Smart Features
- **Payment Arrangement Detection**: Automatically skip reminders when payment arrangements exist
- **Customer History Learning**: Adjust reminder frequency based on payment patterns
- **Dispute Handling**: Pause reminders during customer disputes
- **High-Value Escalation**: Escalate high-value overdue invoices to management
- **Weekend/Holiday Respect**: Professional timing that avoids weekends and holidays

## 🏗️ Architecture

### Backend Components

#### Models
- **`EmailReminder`**: Individual reminder instances with scheduling and status
- **`ReminderSchedule`**: User-configurable reminder schedules and rules
- **`EmailTemplate`**: Email templates for different reminder types
- **`EmailDelivery`**: Email delivery tracking and analytics

#### Services
- **`ReminderSchedulingService`**: Core logic for scheduling and managing reminders
- **`ReminderProcessingService`**: Processing due reminders and handling escalations
- **`EmailService`**: Email delivery with SendGrid/Nodemailer integration

#### Background Jobs
- **`reminderJobs.ts`**: Cron-based scheduling and Bull queue management
- **Daily Processing**: Automated reminder processing at 9 AM
- **Retry Logic**: Failed reminder retry every 4 hours
- **Escalation Processing**: Manager escalation notifications
- **Analytics**: Monthly performance analytics generation

### Frontend Components

#### React Components
- **`ReminderSettings`**: Comprehensive schedule configuration interface
- **`ReminderTimeline`**: Visual timeline representation of reminder schedules
- **`ReminderAnalytics`**: Detailed analytics and performance metrics

#### Features
- **Visual Timeline**: Drag-and-drop reminder scheduling
- **Template Selection**: Choose email templates for each reminder type
- **Customer Filters**: Exclude specific customers or set minimum amounts
- **Test Functionality**: Send test reminders to verify settings
- **Real-time Updates**: Live preview of reminder configurations

## 📧 Email Templates

### Built-in Templates
1. **`reminder-gentle.ejs`**: Friendly 7-day overdue reminder
2. **`reminder-firm.ejs`**: Firm 14-day overdue reminder
3. **`reminder-final.ejs`**: Final notice for 30+ days overdue
4. **`invoice.ejs`**: Standard invoice email template

### Template Features
- **Responsive Design**: Mobile-optimized email layouts
- **Dynamic Content**: Invoice details, customer information, payment links
- **Branding Support**: Company logo, colors, and contact information
- **Professional Styling**: Clean, modern design with clear call-to-actions

## 🔧 Configuration

### Environment Variables
```bash
# Email Service
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@company.com
NODEMAILER_HOST=smtp.gmail.com
NODEMAILER_PORT=587
NODEMAILER_USER=your_email@gmail.com
NODEMAILER_PASS=your_app_password

# Redis (for Bull queue)
REDIS_URL=redis://localhost:6379

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/invo
```

### Default Schedules
The system creates three default reminder schedules for new users:

1. **Standard Schedule**
   - 7 days before due date
   - On due date
   - 7 days after due date
   - 14 days after due date

2. **Aggressive Schedule**
   - 7 days before due date
   - 3 days before due date
   - 1 day before due date
   - On due date
   - 3 days after due date
   - 7 days after due date
   - 14 days after due date
   - 30 days after due date

3. **Gentle Schedule**
   - 3 days before due date
   - On due date
   - 7 days after due date

## 📊 Analytics & Reporting

### Key Metrics
- **Reminder Effectiveness**: Response rates by timing and template
- **Customer Engagement**: High/medium/low engagement segmentation
- **Revenue Impact**: Total revenue generated from reminders
- **Performance Trends**: Day-of-week analysis and response time tracking

### Data Points
- Total reminders sent vs. delivered
- Open rates and click-through rates
- Payment response rates by reminder type
- Customer engagement levels
- Template performance comparison

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd server
npm install node-cron bull @sendgrid/mail nodemailer ejs
```

### 2. Set Up Database
```bash
# Run migrations
npx sequelize-cli db:migrate

# Seed default data
npx sequelize-cli db:seed:all
```

### 3. Configure Environment
Copy `email-config.example` to `.env` and configure your email settings.

### 4. Start the Server
```bash
npm start
```

The system will automatically:
- Initialize the email service
- Set up background reminder jobs
- Create default reminder schedules for existing users

## 📋 API Endpoints

### Reminder Schedule Management
- `GET /api/reminders/schedules` - List user's reminder schedules
- `POST /api/reminders/schedules` - Create new schedule
- `PUT /api/reminders/schedules/:id` - Update schedule
- `DELETE /api/reminders/schedules/:id` - Delete schedule

### Reminder Management
- `GET /api/invoices/:id/reminders` - List reminders for invoice
- `POST /api/reminders/cancel/:id` - Cancel scheduled reminder
- `GET /api/reminders/analytics` - Get reminder effectiveness data

### Testing & Preview
- `POST /api/reminders/test` - Send test reminder
- `POST /api/reminders/preview` - Preview reminder email
- `POST /api/reminders/process` - Manually trigger processing

## 🔄 Background Jobs

### Daily Processing (9:00 AM)
- Process all due reminders
- Send scheduled reminder emails
- Update reminder statuses

### Retry Logic (Every 4 Hours)
- Retry failed reminder deliveries
- Update failure reasons and attempt counts
- Escalate persistent failures

### Escalation Processing (Daily)
- Identify invoices requiring escalation
- Send escalation emails to managers
- Update escalation status

### Analytics Generation (Monthly)
- Calculate reminder effectiveness metrics
- Generate performance reports
- Clean up old reminder data

## 🎯 Business Logic

### Smart Reminder Rules
- **Payment Arrangements**: Skip reminders when payment plans exist
- **Customer Preferences**: Respect communication frequency preferences
- **Dispute Handling**: Pause reminders during active disputes
- **High-Value Escalation**: Escalate invoices above threshold amounts
- **Response Learning**: Adjust timing based on customer response patterns

### Escalation Logic
- **Automatic Escalation**: Trigger after configurable days overdue
- **Manager Notifications**: Send escalation emails to specified addresses
- **Priority Handling**: High-value invoices escalated immediately
- **Customer Communication**: Maintain professional relationship during escalation

## 🛡️ Error Handling & Reliability

### Retry Mechanisms
- **Exponential Backoff**: Progressive retry delays for failed deliveries
- **Maximum Attempts**: Configurable retry limits per reminder
- **Failure Tracking**: Detailed logging of failure reasons
- **Graceful Degradation**: Fallback to alternative email services

### Monitoring & Logging
- **Comprehensive Logging**: All reminder activities logged with timestamps
- **Performance Metrics**: Response times and success rates tracked
- **Error Reporting**: Detailed error information for troubleshooting
- **Health Checks**: System status monitoring and alerting

## 🔒 Security & Privacy

### Data Protection
- **Customer Consent**: Respect customer communication preferences
- **Data Encryption**: Secure storage of customer information
- **Access Control**: User-based reminder schedule management
- **Audit Logging**: Track all reminder-related activities

### Rate Limiting
- **Email Throttling**: Prevent email service abuse
- **Customer Limits**: Respect customer communication frequency
- **Queue Management**: Robust job queue with Redis backend
- **Spam Prevention**: Follow email best practices and regulations

## 📱 Frontend Integration

### React Components
The frontend components provide a complete interface for:
- **Schedule Configuration**: Set up reminder timing and rules
- **Visual Timeline**: Drag-and-drop reminder scheduling
- **Template Management**: Choose and customize email templates
- **Analytics Dashboard**: Monitor reminder performance
- **Testing Tools**: Verify reminder configurations

### State Management
- **Custom Hooks**: `useReminderSettings` for schedule management
- **Real-time Updates**: Live preview of reminder configurations
- **Form Validation**: Comprehensive input validation and error handling
- **Responsive Design**: Mobile-optimized interface

## 🧪 Testing

### Test Reminders
- **Customer Selection**: Choose test recipients
- **Template Preview**: See how reminders will appear
- **Delivery Testing**: Verify email delivery and formatting
- **Configuration Validation**: Test reminder schedule logic

### Integration Testing
- **Email Service**: Test SendGrid and Nodemailer integration
- **Background Jobs**: Verify cron job execution
- **Database Operations**: Test reminder CRUD operations
- **API Endpoints**: Validate all reminder endpoints

## 🚀 Deployment

### Production Considerations
- **Redis Setup**: Configure Redis for Bull queue management
- **Email Service**: Set up SendGrid with proper authentication
- **Monitoring**: Implement logging and monitoring solutions
- **Scaling**: Configure job queue workers for high volume

### Environment Setup
- **Development**: Local Redis and email testing
- **Staging**: Production-like environment for testing
- **Production**: Full production deployment with monitoring

## 📈 Performance & Scalability

### Optimization Features
- **Batch Processing**: Process multiple reminders efficiently
- **Queue Management**: Redis-backed job queue for reliability
- **Database Indexing**: Optimized queries for reminder lookups
- **Caching**: Template and configuration caching

### Scaling Considerations
- **Horizontal Scaling**: Multiple worker processes
- **Load Balancing**: Distribute reminder processing
- **Database Sharding**: Scale reminder data storage
- **CDN Integration**: Optimize email template delivery

## 🔮 Future Enhancements

### Planned Features
- **AI-Powered Timing**: Machine learning for optimal reminder timing
- **Advanced Segmentation**: Customer behavior-based reminder strategies
- **Multi-Channel**: SMS and push notification support
- **Predictive Analytics**: Forecast payment likelihood and timing
- **Integration APIs**: Third-party payment system integration

### Extensibility
- **Plugin System**: Custom reminder logic and templates
- **Webhook Support**: Real-time notification integration
- **Custom Fields**: Extensible reminder data structures
- **Multi-Tenant**: Support for multiple organizations

## 📚 Additional Resources

### Documentation
- [Email Service Documentation](./EMAIL_DELIVERY_README.md)
- [API Reference](./API_REFERENCE.md)
- [Database Schema](./DATABASE_SCHEMA.md)

### Support
- [Troubleshooting Guide](./TROUBLESHOOTING.md)
- [FAQ](./FAQ.md)
- [Contact Support](./SUPPORT.md)

---

**Note**: This system is designed to be production-ready with comprehensive error handling, monitoring, and scalability features. Always test thoroughly in a staging environment before deploying to production.
