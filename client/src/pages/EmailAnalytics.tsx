import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Paper,
  useTheme,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Timeline as TimelineIcon,
  People as PeopleIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import EmailAnalyticsDashboard from '../components/analytics/EmailAnalyticsDashboard';
import ReminderAnalytics from '../components/email/ReminderAnalytics';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`email-analytics-tabpanel-${index}`}
      aria-labelledby={`email-analytics-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `email-analytics-tab-${index}`,
    'aria-controls': `email-analytics-tabpanel-${index}`,
  };
}

const EmailAnalytics: React.FC = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [userId] = useState(1); // TODO: Get from auth context
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Handle snackbar close
  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Show success message
  const showSuccess = (message: string) => {
    setSnackbar({
      open: true,
      message,
      severity: 'success'
    });
  };

  // Show error message
  const showError = (message: string) => {
    setSnackbar({
      open: true,
      message,
      severity: 'error'
    });
  };

  // Show warning message
  const showWarning = (message: string) => {
    setSnackbar({
      open: true,
      message,
      severity: 'warning'
    });
  };

  // Show info message
  const showInfo = (message: string) => {
    setSnackbar({
      open: true,
      message,
      severity: 'info'
    });
  };

  return (
    <Container maxWidth="xl">
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom>
          Email Analytics & Insights
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Comprehensive analytics dashboard for email campaigns, customer engagement, and business performance
        </Typography>
      </Box>

      {/* Navigation Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="Email analytics tabs"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              minHeight: 64,
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500
            }
          }}
        >
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <DashboardIcon />
                Dashboard
              </Box>
            }
            {...a11yProps(0)}
          />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <TimelineIcon />
                Performance
              </Box>
            }
            {...a11yProps(1)}
          />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <PeopleIcon />
                Customer Engagement
              </Box>
            }
            {...a11yProps(2)}
          />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <AssessmentIcon />
                Reminder Analytics
              </Box>
            }
            {...a11yProps(3)}
          />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <SettingsIcon />
                Settings
              </Box>
            }
            {...a11yProps(4)}
          />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      <TabPanel value={activeTab} index={0}>
        <EmailAnalyticsDashboard userId={userId} />
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <Box>
          <Typography variant="h4" component="h2" gutterBottom>
            Email Performance Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary" mb={3}>
            Detailed performance metrics and trends for your email campaigns
          </Typography>
          
          {/* TODO: Add detailed performance analytics components */}
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              Detailed Performance Analytics Coming Soon
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This section will include advanced performance metrics, A/B testing results, and detailed campaign analysis.
            </Typography>
          </Paper>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        <Box>
          <Typography variant="h4" component="h2" gutterBottom>
            Customer Engagement Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary" mb={3}>
            Deep insights into customer behavior, engagement patterns, and segmentation analysis
          </Typography>
          
          {/* TODO: Add customer engagement analytics components */}
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              Customer Engagement Analytics Coming Soon
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This section will include customer segmentation, behavior analysis, and engagement scoring.
            </Typography>
          </Paper>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={3}>
        <Box>
          <Typography variant="h4" component="h2" gutterBottom>
            Reminder Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary" mb={3}>
            Performance metrics and effectiveness analysis for automated email reminders
          </Typography>
          
          <ReminderAnalytics
            userId={userId}
            dateRange={{
              start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              end: new Date()
            }}
          />
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={4}>
        <Box>
          <Typography variant="h4" component="h2" gutterBottom>
            Analytics Settings
          </Typography>
          <Typography variant="body1" color="text.secondary" mb={3}>
            Configure analytics preferences, data retention policies, and reporting schedules
          </Typography>
          
          {/* TODO: Add analytics settings components */}
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              Analytics Settings Coming Soon
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This section will include data retention settings, export preferences, and notification configurations.
            </Typography>
          </Paper>
        </Box>
      </TabPanel>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default EmailAnalytics;
