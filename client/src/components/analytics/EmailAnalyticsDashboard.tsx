import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
  Alert,
  CircularProgress,
  TextField,
  useTheme
} from '@mui/material';
import {
  DateRangePicker,
  DateRange,
  DateRangePickerDay
} from '@mui/x-date-pickers-pro';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Refresh as RefreshIcon, Download as DownloadIcon, Insights as InsightsIcon } from '@mui/icons-material';
import EmailMetricsCards from './EmailMetricsCards';
import EmailPerformanceChart from './EmailPerformanceChart';
import TemplatePerformanceTable from './TemplatePerformanceTable';
import CustomerEngagementMatrix from './CustomerEngagementMatrix';

// Types for analytics data
interface EmailMetrics {
  totalSent: number;
  totalDelivered: number;
  totalOpened: number;
  totalClicked: number;
  totalConverted: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  averageTimeToOpen: number;
  averageTimeToClick: number;
  averageTimeSpent: number;
  totalRevenue: number;
  averageOrderValue: number;
  deviceBreakdown: {
    desktop: { count: number; rate: number };
    mobile: { count: number; rate: number };
    tablet: { count: number; rate: number };
  };
  clientBreakdown: Array<{
    client: string;
    count: number;
    rate: number;
  }>;
  locationBreakdown: Array<{
    location: string;
    count: number;
    rate: number;
  }>;
}

interface TemplatePerformance {
  templateId: number;
  templateName: string;
  templateType: string;
  totalSent: number;
  totalOpens: number;
  totalClicks: number;
  totalConversions: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  averageTimeToOpen: number;
  averageTimeToClick: number;
  averageTimeSpent: number;
  totalRevenue: number;
  revenuePerEmail: number;
  lastUsed: Date;
  usageFrequency: number;
}

interface CustomerEngagement {
  customerId: number;
  customerName: string;
  totalEmails: number;
  totalOpens: number;
  totalClicks: number;
  totalConversions: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  lastEngagement: Date;
  averageTimeToEngage: number;
  engagementLevel: 'high' | 'medium' | 'low' | 'none';
  preferredDevice: string;
  preferredTime: string;
}

interface EmailAnalyticsDashboardProps {
  userId: number;
}

const EmailAnalyticsDashboard: React.FC<EmailAnalyticsDashboardProps> = ({ userId }) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange<Date>>([
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    new Date()
  ]);
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<number | null>(null);
  const [groupBy, setGroupBy] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Analytics data state
  const [metrics, setMetrics] = useState<EmailMetrics | null>(null);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [topTemplates, setTopTemplates] = useState<TemplatePerformance[]>([]);
  const [customerEngagement, setCustomerEngagement] = useState<CustomerEngagement[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  // Load analytics data
  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [startDate, endDate] = dateRange;
      if (!startDate || !endDate) return;

      // Load dashboard metrics
      const dashboardResponse = await fetch(
        `/api/analytics/email/dashboard?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}${
          selectedTemplate ? `&templateId=${selectedTemplate}` : ''
        }${
          selectedCustomer ? `&customerId=${selectedCustomer}` : ''
        }`
      );

      if (!dashboardResponse.ok) {
        throw new Error('Failed to load dashboard data');
      }

      const dashboardData = await dashboardResponse.json();
      setMetrics(dashboardData.metrics);
      setTopTemplates(dashboardData.topTemplates || []);
      setRecentActivity(dashboardData.recentActivity || []);

      // Load performance data
      const performanceResponse = await fetch(
        `/api/analytics/email/performance?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}&groupBy=${groupBy}`
      );

      if (!performanceResponse.ok) {
        throw new Error('Failed to load performance data');
      }

      const performanceData = await performanceResponse.json();
      setPerformanceData(performanceData.performanceData || []);

      // Load customer engagement data
      const engagementResponse = await fetch(
        `/api/analytics/customers/engagement?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      );

      if (engagementResponse.ok) {
        const engagementData = await engagementResponse.json();
        setCustomerEngagement(engagementData.customers || []);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount and when filters change
  useEffect(() => {
    loadAnalyticsData();
  }, [dateRange, selectedTemplate, selectedCustomer, groupBy]);

  // Handle date range change
  const handleDateRangeChange = (newDateRange: DateRange<Date>) => {
    setDateRange(newDateRange);
  };

  // Handle template selection
  const handleTemplateSelect = (templateId: number) => {
    setSelectedTemplate(templateId === selectedTemplate ? null : templateId);
  };

  // Handle customer selection
  const handleCustomerSelect = (customerId: number) => {
    setSelectedCustomer(customerId === selectedCustomer ? null : customerId);
  };

  // Handle refresh
  const handleRefresh = () => {
    loadAnalyticsData();
  };

  // Handle export
  const handleExport = async () => {
    try {
      const [startDate, endDate] = dateRange;
      if (!startDate || !endDate) return;

      const response = await fetch(
        `/api/analytics/exports/email?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}&format=json&includeDetails=true`
      );

      if (!response.ok) {
        throw new Error('Failed to export data');
      }

      const data = await response.json();
      
      // Create and download JSON file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `email-analytics-${startDate.toISOString().split('T')[0]}-to-${endDate.toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export data');
    }
  };

  // Format metrics for display
  const formatMetrics = (): any => {
    if (!metrics) return null;

    return {
      totalSent: {
        title: 'Total Sent',
        value: metrics.totalSent.toLocaleString(),
        change: 12.5,
        trend: 'up' as const,
        format: 'number' as const
      },
      deliveryRate: {
        title: 'Delivery Rate',
        value: `${metrics.deliveryRate.toFixed(1)}%`,
        change: 2.1,
        trend: 'up' as const,
        format: 'percentage' as const
      },
      openRate: {
        title: 'Open Rate',
        value: `${metrics.openRate.toFixed(1)}%`,
        change: 5.2,
        trend: 'up' as const,
        format: 'percentage' as const
      },
      clickRate: {
        title: 'Click Rate',
        value: `${metrics.clickRate.toFixed(1)}%`,
        change: 8.7,
        trend: 'up' as const,
        format: 'percentage' as const
      },
      conversionRate: {
        title: 'Conversion Rate',
        value: `${metrics.conversionRate.toFixed(1)}%`,
        change: 15.3,
        trend: 'up' as const,
        format: 'percentage' as const
      },
      revenue: {
        title: 'Total Revenue',
        value: new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD'
        }).format(metrics.totalRevenue),
        change: 18.9,
        trend: 'up' as const,
        format: 'currency' as const
      }
    };
  };

  if (loading && !metrics) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h3" component="h1" gutterBottom>
              Email Analytics Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track email performance, engagement, and conversion metrics
            </Typography>
          </Box>
          
          <Box display="flex" gap={2}>
            <Button
              variant="outlined"
              startIcon={<InsightsIcon />}
              onClick={() => {/* TODO: Show insights modal */}}
            >
              View Insights
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleExport}
            >
              Export Data
            </Button>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <DateRangePicker
                value={dateRange}
                onChange={handleDateRangeChange}
                label="Date Range"
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Group By</InputLabel>
                <Select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as 'daily' | 'weekly' | 'monthly')}
                  label="Group By"
                >
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Template Filter</InputLabel>
                <Select
                  value={selectedTemplate || ''}
                  onChange={(e) => setSelectedTemplate(e.target.value ? Number(e.target.value) : null)}
                  label="Template Filter"
                >
                  <MenuItem value="">All Templates</MenuItem>
                  {topTemplates.map(template => (
                    <MenuItem key={template.templateId} value={template.templateId}>
                      {template.templateName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Customer Filter</InputLabel>
                <Select
                  value={selectedCustomer || ''}
                  onChange={(e) => setSelectedCustomer(e.target.value ? Number(e.target.value) : null)}
                  label="Customer Filter"
                >
                  <MenuItem value="">All Customers</MenuItem>
                  {customerEngagement.slice(0, 10).map(customer => (
                    <MenuItem key={customer.customerId} value={customer.customerId}>
                      {customer.customerName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Metrics Cards */}
        {metrics && (
          <Box mb={4}>
            <EmailMetricsCards metrics={formatMetrics()} />
          </Box>
        )}

        {/* Performance Chart */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Email Performance Over Time
          </Typography>
          <EmailPerformanceChart
            data={performanceData}
            metric="sent"
            onMetricChange={() => {}}
            timeframe={groupBy}
            onTimeframeChange={() => {}}
          />
        </Paper>

        {/* Template Performance */}
        <Grid container spacing={3} mb={4}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>
                Template Performance
              </Typography>
              <TemplatePerformanceTable
                templates={topTemplates}
                sortBy="openRate"
                onSortChange={() => {}}
                onTemplateSelect={handleTemplateSelect}
              />
            </Paper>
          </Grid>
          
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>
                Device Breakdown
              </Typography>
              {metrics?.deviceBreakdown && (
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="body2">Desktop</Typography>
                    <Typography variant="h6">{metrics.deviceBreakdown.desktop.rate.toFixed(1)}%</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="body2">Mobile</Typography>
                    <Typography variant="h6">{metrics.deviceBreakdown.mobile.rate.toFixed(1)}%</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2">Tablet</Typography>
                    <Typography variant="h6">{metrics.deviceBreakdown.tablet.rate.toFixed(1)}%</Typography>
                  </Box>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Customer Engagement Matrix */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Customer Engagement Matrix
          </Typography>
          <CustomerEngagementMatrix
            customers={customerEngagement}
            onCustomerSelect={handleCustomerSelect}
          />
        </Paper>

        {/* Recent Activity */}
        {recentActivity.length > 0 && (
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Recent Activity
            </Typography>
            <Box>
              {recentActivity.map((activity, index) => (
                <Box key={index} display="flex" justifyContent="space-between" alignItems="center" py={1}>
                  <Box>
                    <Typography variant="body2">
                      {activity.customer?.name || 'Unknown Customer'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {activity.emailDelivery?.emailTemplate?.name || 'Unknown Template'}
                    </Typography>
                  </Box>
                  <Box display="flex" gap={1}>
                    <Chip
                      label={`${activity.openCount} opens`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      label={`${activity.clickCount} clicks`}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        )}
      </Container>
    </LocalizationProvider>
  );
};

export default EmailAnalyticsDashboard;
