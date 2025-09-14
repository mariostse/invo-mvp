# Email Analytics System

## Overview

The Email Analytics System provides comprehensive insights into email campaign performance, customer engagement, and business metrics. It offers real-time tracking, detailed reporting, and actionable insights to optimize email marketing strategies.

## Features

### 📊 Dashboard Analytics
- **Real-time Metrics**: Live tracking of email performance indicators
- **KPI Cards**: Key performance indicators with trend analysis
- **Performance Charts**: Interactive charts with multiple visualization options
- **Device & Client Breakdown**: Detailed analysis of email client and device usage

### 📈 Performance Tracking
- **Delivery Metrics**: Track email delivery rates and bounce analysis
- **Engagement Metrics**: Monitor open rates, click rates, and conversion rates
- **Revenue Tracking**: Measure email campaign ROI and revenue generation
- **Time-based Analysis**: Performance trends over daily, weekly, and monthly periods

### 👥 Customer Engagement
- **Engagement Matrix**: Visual representation of customer engagement levels
- **Behavioral Analysis**: Track customer interaction patterns
- **Segmentation**: Group customers by engagement levels and behavior
- **Personalization Insights**: Data-driven personalization recommendations

### 📧 Template Performance
- **Template Analytics**: Performance comparison across email templates
- **A/B Testing Results**: Statistical analysis of template variations
- **Optimization Suggestions**: Data-driven recommendations for improvement
- **Usage Statistics**: Template usage frequency and effectiveness

### 🔄 Reminder Analytics
- **Reminder Effectiveness**: Track automated reminder performance
- **Payment Conversion**: Measure reminder impact on payment collection
- **Timing Optimization**: Analyze optimal reminder timing
- **Escalation Analysis**: Performance of escalation strategies

## Architecture

### Frontend Components

#### EmailAnalyticsDashboard
Main dashboard component that orchestrates all analytics views:
- **EmailMetricsCards**: Displays key performance metrics
- **EmailPerformanceChart**: Interactive performance charts
- **TemplatePerformanceTable**: Sortable template performance data
- **CustomerEngagementMatrix**: Customer engagement visualization

#### EmailMetricsCards
Metric cards displaying:
- Total emails sent
- Delivery rates
- Open rates
- Click rates
- Conversion rates
- Revenue metrics

#### EmailPerformanceChart
Interactive charts with:
- Multiple chart types (line, bar, area)
- Configurable metrics and timeframes
- Custom tooltips and legends
- Responsive design

#### TemplatePerformanceTable
Sortable table showing:
- Template performance metrics
- Engagement rates
- Revenue per email
- Usage statistics

#### CustomerEngagementMatrix
Customer engagement visualization with:
- Matrix and table view modes
- Engagement level filtering
- Performance metrics
- Interactive customer selection

### Data Flow

```
Email Delivery → Tracking Events → Analytics Processing → Dashboard Display
     ↓                    ↓              ↓              ↓
  SendGrid API    →   Webhooks    →   Database    →   React Components
  Nodemailer      →   Tracking    →   Aggregation →   Charts & Tables
```

### Analytics Pipeline

1. **Data Collection**: Email delivery events, opens, clicks, conversions
2. **Data Processing**: Real-time aggregation and calculation of metrics
3. **Data Storage**: Optimized database storage with proper indexing
4. **Data Retrieval**: Efficient queries for dashboard components
5. **Data Visualization**: Interactive charts and tables

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL database
- Redis (for caching and job queues)
- SendGrid API key (optional)

### Frontend Dependencies
```bash
npm install @mui/material @emotion/react @emotion/styled
npm install @mui/icons-material @mui/x-date-pickers
npm install recharts date-fns
```

### Backend Dependencies
```bash
npm install sequelize pg pg-hstore
npm install redis bull node-cron
npm install @sendgrid/mail nodemailer
```

### Environment Configuration
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/invo

# Redis
REDIS_URL=redis://localhost:6379

# SendGrid
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@yourcompany.com

# Analytics
ANALYTICS_ENABLED=true
ANALYTICS_RETENTION_DAYS=365
ANALYTICS_BATCH_SIZE=1000
```

## Usage

### Dashboard Access
Navigate to `/analytics/email` to access the main analytics dashboard.

### Filtering & Date Ranges
- **Date Range Picker**: Select custom date ranges for analysis
- **Template Filtering**: Filter data by specific email templates
- **Customer Filtering**: Focus on specific customer segments
- **Time Grouping**: View data by daily, weekly, or monthly periods

### Exporting Data
- **JSON Export**: Download analytics data in JSON format
- **CSV Export**: Export data for external analysis tools
- **PDF Reports**: Generate printable analytics reports
- **Scheduled Reports**: Automated report generation and delivery

### Custom Metrics
- **Custom KPIs**: Define business-specific metrics
- **Goal Tracking**: Set and monitor performance goals
- **Alert Thresholds**: Configure performance alerts
- **Benchmarking**: Compare performance against industry standards

## API Endpoints

### Dashboard Metrics
```http
GET /api/analytics/email/dashboard
GET /api/analytics/email/performance
GET /api/analytics/customers/engagement
```

### Template Analytics
```http
GET /api/analytics/templates/performance
GET /api/analytics/templates/{id}/details
GET /api/analytics/templates/{id}/ab-testing
```

### Customer Analytics
```http
GET /api/analytics/customers/segments
GET /api/analytics/customers/{id}/behavior
GET /api/analytics/customers/engagement-trends
```

### Export & Reporting
```http
GET /api/analytics/exports/email
GET /api/analytics/reports/scheduled
POST /api/analytics/reports/generate
```

## Data Models

### EmailDelivery
Tracks individual email delivery events:
```typescript
interface EmailDelivery {
  id: number;
  userId: number;
  invoiceId: number;
  customerId: number;
  emailTemplateId: number;
  status: 'sent' | 'delivered' | 'bounced' | 'failed';
  sentAt: Date;
  deliveredAt?: Date;
  openedAt?: Date;
  clickedAt?: Date;
  convertedAt?: Date;
  deviceInfo?: string;
  clientInfo?: string;
  locationInfo?: string;
  trackingData?: object;
}
```

### EmailAnalytics
Aggregated analytics data:
```typescript
interface EmailAnalytics {
  date: string;
  totalSent: number;
  totalDelivered: number;
  totalOpened: number;
  totalClicked: number;
  totalConverted: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  revenue: number;
  deviceBreakdown: object;
  clientBreakdown: object;
  locationBreakdown: object;
}
```

## Performance Optimization

### Database Optimization
- **Indexing**: Strategic database indexes for analytics queries
- **Partitioning**: Time-based table partitioning for large datasets
- **Caching**: Redis caching for frequently accessed metrics
- **Query Optimization**: Efficient SQL queries with proper joins

### Frontend Optimization
- **Lazy Loading**: Load analytics components on demand
- **Data Pagination**: Efficient data loading for large datasets
- **Chart Optimization**: Optimized chart rendering and updates
- **State Management**: Efficient React state management

### Caching Strategy
- **Metric Caching**: Cache calculated metrics for 5-15 minutes
- **Chart Data Caching**: Cache chart data for 1-5 minutes
- **User Preferences**: Cache user dashboard preferences
- **Export Caching**: Cache generated reports

## Security & Privacy

### Data Protection
- **User Isolation**: Users can only access their own analytics data
- **Data Encryption**: Sensitive data encrypted at rest and in transit
- **Access Control**: Role-based access control for analytics features
- **Audit Logging**: Track all analytics data access and modifications

### Privacy Compliance
- **GDPR Compliance**: Data retention and deletion policies
- **Data Anonymization**: Anonymize customer data for aggregate analytics
- **Consent Management**: Track customer consent for analytics
- **Data Portability**: Export customer data on request

## Monitoring & Maintenance

### Health Checks
- **Database Connectivity**: Monitor database connection health
- **API Performance**: Track API response times and errors
- **Data Freshness**: Monitor data update frequency
- **System Resources**: Monitor CPU, memory, and disk usage

### Maintenance Tasks
- **Data Cleanup**: Regular cleanup of old analytics data
- **Index Maintenance**: Optimize database indexes
- **Cache Invalidation**: Clear stale cached data
- **Performance Tuning**: Optimize slow queries and operations

## Troubleshooting

### Common Issues

#### Slow Dashboard Loading
- Check database query performance
- Verify Redis cache connectivity
- Review frontend bundle size
- Check network latency

#### Missing Analytics Data
- Verify email tracking is enabled
- Check webhook configurations
- Review database connectivity
- Validate data processing pipeline

#### Chart Rendering Issues
- Check browser compatibility
- Verify chart library versions
- Review data format consistency
- Check JavaScript console errors

### Debug Mode
Enable debug mode for detailed logging:
```env
DEBUG=analytics:*
LOG_LEVEL=debug
```

## Future Enhancements

### Planned Features
- **Predictive Analytics**: Machine learning for engagement prediction
- **Advanced Segmentation**: AI-powered customer segmentation
- **Real-time Alerts**: Instant performance notifications
- **Mobile App**: Native mobile analytics application

### Integration Opportunities
- **CRM Integration**: Connect with customer relationship systems
- **Marketing Automation**: Integrate with marketing platforms
- **Business Intelligence**: Connect with BI tools
- **API Marketplace**: Public API for third-party integrations

## Support & Documentation

### Resources
- **API Documentation**: Complete API reference
- **Component Library**: Reusable analytics components
- **Best Practices**: Analytics implementation guidelines
- **Video Tutorials**: Step-by-step implementation guides

### Community
- **GitHub Issues**: Bug reports and feature requests
- **Discord Channel**: Community discussions and support
- **Documentation Wiki**: Community-contributed documentation
- **Code Examples**: Sample implementations and use cases

## License

This Email Analytics System is part of the Invo application and follows the same licensing terms.

---

For technical support or questions, please refer to the main project documentation or create an issue in the project repository.
