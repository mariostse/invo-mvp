# 📊 Reports & Export System

This document describes the comprehensive reporting and export functionality implemented in the invoicing application.

## 🎯 Overview

The reporting system provides:
- **Dashboard Analytics**: Financial summaries, charts, and business insights
- **Aging Reports**: Track overdue invoices by time periods
- **CSV Exports**: Download data for external analysis and accounting
- **Real-time Data**: Live updates with period filtering (month/quarter)

## 🚀 Features

### 1. Dashboard Analytics
- **Financial Summary Cards**
  - Total Invoiced (current period)
  - Total Received (current period)
  - Total Outstanding (all time)
- **Charts & Visualizations**
  - Invoice Status Distribution
  - Payment Method Distribution
  - Top Customers by Revenue
- **Period Filtering**
  - Current Month (default)
  - Current Quarter
  - Real-time data refresh

### 2. Aging Report
- **Time-based Grouping**
  - 0-30 days overdue
  - 31-60 days overdue
  - 61-90 days overdue
  - 90+ days overdue
- **Detailed Information**
  - Invoice count per period
  - Total outstanding amount
  - Individual invoice details
- **Color-coded Status**
  - Green: 0-30 days
  - Yellow: 31-60 days
  - Orange: 61-90 days
  - Red: 90+ days

### 3. CSV Export System
- **Export Types**
  - Invoices (with payment status)
  - Customers (with invoice history)
  - Payments (with invoice details)
- **Filtering Options**
  - Date ranges
  - Status filters
  - Payment method filters
- **File Naming**
  - Automatic date stamps
  - Descriptive filenames
  - Proper MIME types

## 🔧 API Endpoints

### Dashboard Data
```http
GET /api/reports/dashboard?period=month|quarter
```

**Response:**
```json
{
  "period": {
    "start": "2024-01-01T00:00:00.000Z",
    "end": "2024-01-31T23:59:59.999Z",
    "type": "month"
  },
  "totals": {
    "invoiced": 15000.00,
    "received": 12000.00,
    "outstanding": 3000.00
  },
  "invoiceStatusCounts": [
    { "status": "Sent", "count": 15 },
    { "status": "Paid", "count": 12 },
    { "status": "Overdue", "count": 3 }
  ],
  "paymentMethodCounts": [
    { "method": "stripe", "count": 8, "total": 8000.00 },
    { "method": "manual", "count": 4, "total": 4000.00 }
  ],
  "topCustomers": [
    {
      "customerId": "uuid",
      "name": "Acme Corp",
      "email": "billing@acme.com",
      "totalInvoiced": 5000.00,
      "invoiceCount": 5
    }
  ]
}
```

### Aging Report
```http
GET /api/reports/aging
```

**Response:**
```json
[
  {
    "range": "0-30 days",
    "invoiceCount": 5,
    "totalAmount": 2500.00,
    "invoices": [
      {
        "id": "uuid",
        "invoiceNumber": "INV-001",
        "customerName": "Acme Corp",
        "dueDate": "2024-01-15",
        "total": 500.00,
        "status": "Sent",
        "outstandingAmount": 500.00
      }
    ]
  }
]
```

### CSV Exports
```http
GET /api/reports/export/invoices?startDate=2024-01-01&endDate=2024-01-31&status=Sent
GET /api/reports/export/customers
GET /api/reports/export/payments?startDate=2024-01-01&endDate=2024-01-31
```

## 🎨 Frontend Components

### Dashboard Page (`/dashboard`)
- **Summary Cards**: Financial overview with icons and colors
- **Charts Section**: Status distribution and payment methods
- **Top Customers Table**: Revenue leaders with contact info
- **Aging Report Table**: Overdue invoice tracking
- **Export Controls**: CSV download buttons
- **Quick Actions**: Navigation to key features

### Key Features
- **Responsive Design**: Mobile-friendly layout
- **Real-time Updates**: Refresh button for latest data
- **Period Switching**: Month/quarter toggle
- **Loading States**: Smooth user experience
- **Error Handling**: Graceful fallbacks

## 📊 Data Aggregation

### Invoice Calculations
- **Total Invoiced**: Sum of all non-draft invoices in period
- **Total Received**: Sum of completed payments in period
- **Outstanding Balance**: Invoice total minus payments received
- **Status Counts**: Grouped by invoice status

### Payment Analysis
- **Method Distribution**: Count and total by payment method
- **Status Tracking**: Completed, pending, failed payments
- **Date Filtering**: Payment date-based queries

### Customer Insights
- **Revenue Ranking**: Top customers by invoice value
- **Invoice Counts**: Total and paid invoice numbers
- **Historical Data**: Creation dates and activity tracking

## 🔒 Security & Authentication

- **JWT Protection**: All endpoints require valid authentication
- **User Isolation**: Data filtered by authenticated user
- **Input Validation**: Query parameter sanitization
- **Rate Limiting**: Protection against abuse

## 🧪 Testing

### Test Scripts
```bash
npm run test:reports    # Test reporting logic
npm run test:email      # Test email functionality
npm run test:payments   # Test payment system
```

### Test Coverage
- ✅ Dashboard data aggregation
- ✅ Aging report logic
- ✅ CSV export structure
- ✅ Date range calculations
- ✅ Outstanding balance calculation
- ✅ Payment method aggregation

## 🚀 Usage Examples

### 1. View Monthly Dashboard
1. Navigate to `/dashboard`
2. Select "This Month" from period dropdown
3. View financial summaries and charts
4. Click refresh button for latest data

### 2. Export Customer Data
1. Go to Export Data section
2. Click "Export Customers" button
3. CSV file downloads automatically
4. Open in Excel/Google Sheets for analysis

### 3. Monitor Aging Report
1. Scroll to Aging Report section
2. View overdue invoice counts by period
3. Click "View Details" for specific invoices
4. Track collection efforts by urgency

### 4. Switch to Quarterly View
1. Change period selector to "This Quarter"
2. Dashboard updates with quarterly data
3. Compare monthly vs quarterly performance
4. Export quarterly reports for stakeholders

## 🔧 Configuration

### Environment Variables
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=invo_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
```

### Dependencies
```json
{
  "json2csv": "^6.0.0",
  "sequelize": "^6.0.0",
  "pg": "^8.0.0"
}
```

## 📈 Performance Considerations

### Database Optimization
- **Indexes**: Proper indexing on date and status fields
- **Queries**: Efficient aggregation with GROUP BY
- **Joins**: Optimized table relationships
- **Caching**: Consider Redis for frequently accessed data

### Frontend Performance
- **Lazy Loading**: Load data on demand
- **Debouncing**: Prevent excessive API calls
- **Caching**: Store dashboard data locally
- **Pagination**: Handle large datasets gracefully

## 🐛 Troubleshooting

### Common Issues
1. **Database Connection Errors**
   - Check PostgreSQL service status
   - Verify connection credentials
   - Ensure database exists

2. **Export Failures**
   - Check file permissions
   - Verify CSV library installation
   - Monitor memory usage for large exports

3. **Dashboard Loading Issues**
   - Check authentication token
   - Verify API endpoint availability
   - Review browser console errors

### Debug Commands
```bash
# Test database connection
npm run test:models

# Test reporting system
npm run test:reports

# Check server logs
npm run dev
```

## 🔮 Future Enhancements

### Planned Features
- **Advanced Charts**: D3.js visualizations
- **PDF Reports**: Professional report generation
- **Email Scheduling**: Automated report delivery
- **Custom Dashboards**: User-defined layouts
- **Real-time Updates**: WebSocket integration
- **Export Formats**: Excel, JSON, XML support

### Integration Opportunities
- **Accounting Software**: QuickBooks, Xero
- **Business Intelligence**: Tableau, Power BI
- **CRM Systems**: Salesforce, HubSpot
- **Payment Processors**: Stripe, PayPal

## 📚 Additional Resources

- [Sequelize Documentation](https://sequelize.org/)
- [JSON to CSV Library](https://github.com/zemirco/json2csv)
- [React Dashboard Patterns](https://reactpatterns.com/)
- [Tailwind CSS Components](https://tailwindui.com/)

---

**Last Updated**: January 2024  
**Version**: 1.0.0  
**Maintainer**: Development Team
