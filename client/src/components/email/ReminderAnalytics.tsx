import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Grid,
  Box,
  Typography,
  Paper,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Divider,
  useTheme
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Email as EmailIcon,
  OpenInBrowser as OpenIcon,
  Mouse as ClickIcon,
  Payment as PaymentIcon,
  Schedule as ScheduleIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { ReminderAnalytics as ReminderAnalyticsType } from '../../types/reminder';

interface ReminderAnalyticsProps {
  userId: number;
  dateRange: { start: Date; end: Date };
  onRefresh?: () => Promise<void>;
}

// Mock data for demonstration - replace with actual API call
const mockAnalytics: ReminderAnalyticsType = {
  totalSent: 1180,
  totalOpened: 840,
  totalClicked: 320,
  totalPaid: 180,
  openRate: 71.2,
  clickRate: 27.1,
  paymentRate: 15.3,
  averageTimeToOpen: 2.1,
  averageTimeToClick: 3.8,
  averageTimeToPayment: 5.2,
  engagementLevels: {
    high: 45,
    medium: 120,
    low: 85
  },
  dayOfWeekPerformance: [
    { day: 'Monday', sent: 180, rate: 72.5 },
    { day: 'Tuesday', sent: 175, rate: 70.8 },
    { day: 'Wednesday', sent: 185, rate: 74.2 },
    { day: 'Thursday', sent: 178, rate: 71.9 },
    { day: 'Friday', sent: 172, rate: 69.4 },
    { day: 'Saturday', sent: 145, rate: 58.6 },
    { day: 'Sunday', sent: 145, rate: 58.6 }
  ],
  topPerformingTemplates: [
    { id: '1', name: 'Gentle Reminder', sent: 300, opened: 45, clicked: 15, paid: 10, openRate: 15.0, clickRate: 5.0, paymentRate: 3.3 },
    { id: '2', name: 'Firm Reminder', sent: 250, opened: 52, clicked: 20, paid: 15, openRate: 20.8, clickRate: 8.0, paymentRate: 6.0 },
    { id: '3', name: 'Final Notice', sent: 200, opened: 38, clicked: 12, paid: 8, openRate: 19.0, clickRate: 6.0, paymentRate: 4.0 }
  ]
};

const ReminderAnalytics: React.FC<ReminderAnalyticsProps> = ({
  userId,
  dateRange,
  onRefresh
}) => {
  const theme = useTheme();
  const [analytics, setAnalytics] = useState<ReminderAnalyticsType>(mockAnalytics);
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('30');

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setLoading(true);
    try {
      await onRefresh();
    } finally {
      setLoading(false);
    }
  };

  const getResponseRateColor = (rate: number) => {
    if (rate >= 20) return theme.palette.success.main;
    if (rate >= 15) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const getResponseRateLabel = (rate: number) => {
    if (rate >= 20) return 'Excellent';
    if (rate >= 15) return 'Good';
    if (rate >= 10) return 'Fair';
    return 'Poor';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Reminder Analytics
        </Typography>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              label="Period"
            >
              <MenuItem value="7">Last 7 days</MenuItem>
              <MenuItem value="30">Last 30 days</MenuItem>
              <MenuItem value="90">Last 90 days</MenuItem>
              <MenuItem value="365">Last year</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} mb={4}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
              <EmailIcon color="primary" sx={{ fontSize: 40 }} />
            </Box>
            <Typography variant="h4" component="div" gutterBottom>
              {analytics.totalSent.toLocaleString()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Reminders Sent
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="center" mt={1}>
              <TrendingUpIcon color="success" fontSize="small" />
              <Typography variant="caption" color="success.main" ml={0.5}>
                +12.5%
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
              <OpenIcon color="info" sx={{ fontSize: 40 }} />
            </Box>
            <Typography variant="h4" component="div" gutterBottom>
              {formatPercentage((analytics.totalOpened / analytics.totalSent) * 100)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Open Rate
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="center" mt={1}>
              <TrendingUpIcon color="success" fontSize="small" />
              <Typography variant="caption" color="success.main" ml={0.5}>
                +5.2%
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
              <PaymentIcon color="success" sx={{ fontSize: 40 }} />
            </Box>
            <Typography variant="h4" component="div" gutterBottom>
              {formatPercentage((analytics.paymentRate) * 100)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Payment Rate
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="center" mt={1}>
              <TrendingUpIcon color="success" fontSize="small" />
              <Typography variant="caption" color="success.main" ml={0.5}>
                +8.7%
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
              <TrendingUpIcon color="primary" sx={{ fontSize: 40 }} />
            </Box>
            <Typography variant="h4" component="div" gutterBottom>
              {formatCurrency(0)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Revenue Generated
            </Typography>
            <Box display="flex" alignItems="center" justifyContent="center" mt={1}>
              <TrendingUpIcon color="success" fontSize="small" />
              <Typography variant="caption" color="success.main" ml={0.5}>
                +15.3%
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Detailed Analytics */}
      <Grid container spacing={3}>
        {/* Reminder Effectiveness by Timing */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Reminder Effectiveness by Timing"
              subheader="Response rates based on when reminders are sent"
            />
            <CardContent>
              <Box mb={3}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">Before Due Date</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {formatPercentage(0)}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={0}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" color="text.secondary">
0 responses from 0 sent
                </Typography>
              </Box>

              <Box mb={3}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">On Due Date</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {formatPercentage(0)}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={0}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" color="text.secondary">
0 responses from 0 sent
                </Typography>
              </Box>

              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">After Due Date</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {formatPercentage(0)}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={0}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" color="text.secondary">
0 responses from 0 sent
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Performing Templates */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Top Performing Templates"
              subheader="Email templates with highest response rates"
            />
            <CardContent>
              {analytics.topPerformingTemplates.map((template, index) => (
                <Box key={template.id} mb={2}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body2" fontWeight="medium">
                      {template.name}
                    </Typography>
                    <Chip
                      label={getResponseRateLabel(template.paymentRate)}
                      size="small"
                      color={template.paymentRate >= 20 ? 'success' : template.paymentRate >= 15 ? 'warning' : 'error'}
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" color="text.secondary">
                      {template.sent} sent, {template.paid} responses
                    </Typography>
                    <Typography variant="body2" fontWeight="bold"                       color={getResponseRateColor(template.paymentRate)}>
                        {formatPercentage(template.paymentRate)}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Customer Engagement */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Customer Engagement Levels"
              subheader="Distribution of customers by engagement"
            />
            <CardContent>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        backgroundColor: theme.palette.success.main,
                        borderRadius: '50%'
                      }}
                    />
                    <Typography variant="body2">High Engagement</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    {analytics.engagementLevels.high}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        backgroundColor: theme.palette.warning.main,
                        borderRadius: '50%'
                      }}
                    />
                    <Typography variant="body2">Medium Engagement</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    {analytics.engagementLevels.medium}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        backgroundColor: theme.palette.error.main,
                        borderRadius: '50%'
                      }}
                    />
                    <Typography variant="body2">Low Engagement</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    {analytics.engagementLevels.low}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Time-Based Analysis */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Day of Week Performance"
              subheader="Response rates by day of the week"
            />
            <CardContent>
              <Box display="flex" flexDirection="column" gap={1}>
                {analytics.dayOfWeekPerformance.map((data: any) => (
                  <Box key={data.day} display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" sx={{ textTransform: 'capitalize', minWidth: 80 }}>
                      {data.day}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Typography variant="caption" color="text.secondary">
                        {data.sent} sent
                      </Typography>
                      <Typography variant="body2" fontWeight="bold" color={getResponseRateColor(data.rate)}>
                        {formatPercentage(data.rate)}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Detailed Statistics Table */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardHeader
              title="Detailed Statistics"
              subheader="Comprehensive breakdown of reminder performance"
            />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Metric</TableCell>
                      <TableCell align="right">Value</TableCell>
                      <TableCell align="right">Change</TableCell>
                      <TableCell align="right">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Average Response Time</TableCell>
                      <TableCell align="right">{analytics.averageTimeToPayment} days</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        -0.5 days
                      </TableCell>
                      <TableCell align="right">
                        <Chip label="Improving" size="small" color="success" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Delivery Rate</TableCell>
                      <TableCell align="right">
                        {formatPercentage((analytics.totalSent / analytics.totalSent) * 100)}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        +2.1%
                      </TableCell>
                      <TableCell align="right">
                        <Chip label="Good" size="small" color="success" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Click Rate</TableCell>
                      <TableCell align="right">
                        {formatPercentage((analytics.totalClicked / analytics.totalSent) * 100)}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        +1.8%
                      </TableCell>
                      <TableCell align="right">
                        <Chip label="Good" size="small" color="success" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Revenue per Reminder</TableCell>
                      <TableCell align="right">
                        {formatCurrency(0)}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        +12.3%
                      </TableCell>
                      <TableCell align="right">
                        <Chip label="Excellent" size="small" color="success" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReminderAnalytics;
