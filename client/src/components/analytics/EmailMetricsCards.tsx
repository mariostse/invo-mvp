import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  useTheme
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Email as EmailIcon,
  OpenInBrowser as OpenIcon,
  Mouse as ClickIcon,
  Payment as PaymentIcon,
  AttachMoney as RevenueIcon,
  CheckCircle as DeliveryIcon
} from '@mui/icons-material';

interface MetricCard {
  title: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
  format: 'number' | 'percentage' | 'currency';
}

interface EmailMetricsCardsProps {
  metrics: {
    totalSent: MetricCard;
    deliveryRate: MetricCard;
    openRate: MetricCard;
    clickRate: MetricCard;
    conversionRate: MetricCard;
    revenue: MetricCard;
  };
}

const EmailMetricsCards: React.FC<EmailMetricsCardsProps> = ({ metrics }) => {
  const theme = useTheme();

  const getMetricIcon = (title: string) => {
    switch (title) {
      case 'Total Sent':
        return <EmailIcon />;
      case 'Delivery Rate':
        return <DeliveryIcon />;
      case 'Open Rate':
        return <OpenIcon />;
      case 'Click Rate':
        return <ClickIcon />;
      case 'Conversion Rate':
        return <PaymentIcon />;
      case 'Total Revenue':
        return <RevenueIcon />;
      default:
        return <EmailIcon />;
    }
  };

  const getMetricColor = (title: string) => {
    switch (title) {
      case 'Total Sent':
        return theme.palette.primary.main;
      case 'Delivery Rate':
        return theme.palette.info.main;
      case 'Open Rate':
        return theme.palette.success.main;
      case 'Click Rate':
        return theme.palette.warning.main;
      case 'Conversion Rate':
        return theme.palette.secondary.main;
      case 'Total Revenue':
        return theme.palette.success.dark;
      default:
        return theme.palette.primary.main;
    }
  };

  const formatChange = (change: number, format: string) => {
    const sign = change >= 0 ? '+' : '';
    const value = Math.abs(change);
    
    switch (format) {
      case 'percentage':
        return `${sign}${value.toFixed(1)}%`;
      case 'currency':
        return `${sign}$${value.toFixed(2)}`;
      default:
        return `${sign}${value.toFixed(1)}`;
    }
  };

  const metricCards = [
    metrics.totalSent,
    metrics.deliveryRate,
    metrics.openRate,
    metrics.clickRate,
    metrics.conversionRate,
    metrics.revenue
  ];

  return (
    <Grid container spacing={3}>
      {metricCards.map((metric, index) => (
        <Grid key={index} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <Card 
            elevation={2}
            sx={{
              height: '100%',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.shadows[8],
                cursor: 'pointer'
              }
            }}
          >
            <CardContent sx={{ p: 3, textAlign: 'center' }}>
              {/* Icon */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  backgroundColor: `${getMetricColor(metric.title)}20`,
                  color: getMetricColor(metric.title),
                  margin: '0 auto 16px',
                  transition: 'all 0.3s ease'
                }}
              >
                {getMetricIcon(metric.title)}
              </Box>

              {/* Title */}
              <Typography
                variant="body2"
                color="text.secondary"
                gutterBottom
                sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}
              >
                {metric.title}
              </Typography>

              {/* Value */}
              <Typography
                variant="h4"
                component="div"
                gutterBottom
                sx={{ 
                  fontWeight: 700,
                  color: theme.palette.text.primary,
                  marginBottom: 1
                }}
              >
                {metric.value}
              </Typography>

              {/* Change Indicator */}
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={1}
              >
                {metric.trend === 'up' ? (
                  <TrendingUpIcon
                    sx={{
                      color: theme.palette.success.main,
                      fontSize: 20
                    }}
                  />
                ) : (
                  <TrendingDownIcon
                    sx={{
                      color: theme.palette.error.main,
                      fontSize: 20
                    }}
                  />
                )}
                
                <Chip
                  label={formatChange(metric.change, metric.format)}
                  size="small"
                  color={metric.trend === 'up' ? 'success' : 'error'}
                  variant="outlined"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.75rem'
                  }}
                />
              </Box>

              {/* Additional Info */}
              <Box
                sx={{
                  marginTop: 2,
                  padding: 1,
                  backgroundColor: theme.palette.grey[50],
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontStyle: 'italic' }}
                >
                  vs. previous period
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default EmailMetricsCards;
