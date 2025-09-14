import React, { useState, useMemo } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
  Paper
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area
} from 'recharts';
import {
  ShowChart as LineIcon,
  BarChart as BarIcon,
  AreaChart as AreaIcon
} from '@mui/icons-material';

interface PerformanceData {
  date: string;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  converted: number;
  bounced: number;
  unsubscribed: number;
}

interface EmailPerformanceChartProps {
  data: PerformanceData[];
  metric: string;
  onMetricChange: (metric: string) => void;
  timeframe: 'daily' | 'weekly' | 'monthly';
  onTimeframeChange: (timeframe: 'daily' | 'weekly' | 'monthly') => void;
}

const EmailPerformanceChart: React.FC<EmailPerformanceChartProps> = ({
  data,
  metric,
  onMetricChange,
  timeframe,
  onTimeframeChange
}) => {
  const theme = useTheme();
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('line');

  // Available metrics for the chart
  const availableMetrics = [
    { key: 'sent', label: 'Emails Sent', color: theme.palette.primary.main },
    { key: 'delivered', label: 'Delivered', color: theme.palette.success.main },
    { key: 'opened', label: 'Opened', color: theme.palette.info.main },
    { key: 'clicked', label: 'Clicked', color: theme.palette.warning.main },
    { key: 'converted', label: 'Converted', color: theme.palette.secondary.main },
    { key: 'bounced', label: 'Bounced', color: theme.palette.error.main },
    { key: 'unsubscribed', label: 'Unsubscribed', color: theme.palette.grey[600] }
  ];

  // Process data for chart display
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.map(item => ({
      ...item,
      // Format date based on timeframe
      date: formatDate(item.date, timeframe),
      // Calculate rates
      deliveryRate: item.sent > 0 ? (item.delivered / item.sent) * 100 : 0,
      openRate: item.delivered > 0 ? (item.opened / item.delivered) * 100 : 0,
      clickRate: item.opened > 0 ? (item.clicked / item.opened) * 100 : 0,
      conversionRate: item.clicked > 0 ? (item.converted / item.clicked) * 100 : 0
    }));
  }, [data, timeframe]);

  // Format date based on timeframe
  const formatDate = (dateString: string, timeframe: string) => {
    const date = new Date(dateString);
    
    switch (timeframe) {
      case 'daily':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      case 'weekly':
        return `Week ${Math.ceil(date.getDate() / 7)}`;
      case 'monthly':
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      default:
        return date.toLocaleDateString();
    }
  };

  // Get chart colors
  const getChartColors = () => {
    return {
      sent: theme.palette.primary.main,
      delivered: theme.palette.success.main,
      opened: theme.palette.info.main,
      clicked: theme.palette.warning.main,
      converted: theme.palette.secondary.main,
      bounced: theme.palette.error.main,
      unsubscribed: theme.palette.grey[600]
    };
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper
          elevation={8}
          sx={{
            p: 2,
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Typography variant="subtitle2" gutterBottom>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Box key={index} display="flex" alignItems="center" gap={1} mb={0.5}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  borderRadius: '50%'
                }}
              />
              <Typography variant="body2" color="text.secondary">
                {entry.name}:
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {entry.value.toLocaleString()}
              </Typography>
            </Box>
          ))}
        </Paper>
      );
    }
    return null;
  };

  // Render chart based on type
  const renderChart = () => {
    const colors = getChartColors();
    
    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis 
              dataKey="date" 
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {availableMetrics.map(metricItem => (
              <Line
                key={metricItem.key}
                type="monotone"
                dataKey={metricItem.key}
                stroke={metricItem.color}
                strokeWidth={2}
                dot={{ fill: metricItem.color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: metricItem.color, strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis 
              dataKey="date" 
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {availableMetrics.map(metricItem => (
              <Bar
                key={metricItem.key}
                dataKey={metricItem.key}
                fill={metricItem.color}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis 
              dataKey="date" 
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              stroke={theme.palette.text.secondary}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {availableMetrics.map(metricItem => (
              <Area
                key={metricItem.key}
                type="monotone"
                dataKey={metricItem.key}
                stackId="1"
                stroke={metricItem.color}
                fill={metricItem.color}
                fillOpacity={0.6}
              />
            ))}
          </AreaChart>
        );

      default:
        return (
          <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            minHeight: 300
          }}>
            <Typography variant="body2" color="text.secondary">
              Unsupported chart type: {chartType}
            </Typography>
          </Box>
        );
    }
  };

  // Handle chart type change
  const handleChartTypeChange = (
    event: React.MouseEvent<HTMLElement>,
    newChartType: 'line' | 'bar' | 'area' | null
  ) => {
    if (newChartType !== null) {
      setChartType(newChartType);
    }
  };

  if (!data || data.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
          bgcolor: 'grey.50',
          borderRadius: 1
        }}
      >
        <Typography variant="body1" color="text.secondary">
          No performance data available for the selected period
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Chart Controls */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" gap={2} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            Chart Type:
          </Typography>
          <ToggleButtonGroup
            value={chartType}
            exclusive
            onChange={handleChartTypeChange}
            size="small"
          >
            <ToggleButton value="line" aria-label="line chart">
              <LineIcon />
            </ToggleButton>
            <ToggleButton value="bar" aria-label="bar chart">
              <BarIcon />
            </ToggleButton>
            <ToggleButton value="area" aria-label="area chart">
              <AreaIcon />
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box display="flex" gap={2} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Metric</InputLabel>
            <Select
              value={metric}
              onChange={(e) => onMetricChange(e.target.value)}
              label="Metric"
            >
              {availableMetrics.map(metricItem => (
                <MenuItem key={metricItem.key} value={metricItem.key}>
                  {metricItem.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Timeframe</InputLabel>
            <Select
              value={timeframe}
              onChange={(e) => onTimeframeChange(e.target.value as 'daily' | 'weekly' | 'monthly')}
              label="Timeframe"
            >
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Chart */}
      <Box sx={{ height: 400, width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </Box>

      {/* Chart Summary */}
      <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Chart Summary:
        </Typography>
        <Box display="flex" gap={3} flexWrap="wrap">
          {availableMetrics.map(metricItem => {
            const total = chartData.reduce((sum, item) => sum + (item[metricItem.key as keyof typeof item] as number || 0), 0);
            const avg = total / chartData.length;
            
            return (
              <Box key={metricItem.key} display="flex" gap={1} alignItems="center">
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    backgroundColor: metricItem.color,
                    borderRadius: '50%'
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {metricItem.label}:
                </Typography>
                <Typography variant="caption" fontWeight="bold">
                  {total.toLocaleString()} total, {avg.toFixed(1)} avg
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};

export default EmailPerformanceChart;
