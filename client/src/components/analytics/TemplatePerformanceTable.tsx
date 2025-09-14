import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TableSortLabel,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip,
  useTheme,
  LinearProgress
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  BarChart as AnalyticsIcon
} from '@mui/icons-material';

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

interface TemplatePerformanceTableProps {
  templates: TemplatePerformance[];
  sortBy: string;
  onSortChange: (field: string) => void;
  onTemplateSelect: (templateId: number) => void;
}

type SortDirection = 'asc' | 'desc';

const TemplatePerformanceTable: React.FC<TemplatePerformanceTableProps> = ({
  templates,
  sortBy,
  onSortChange,
  onTemplateSelect
}) => {
  const theme = useTheme();
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Sort templates based on current sort field and direction
  const sortedTemplates = useMemo(() => {
    if (!templates || templates.length === 0) return [];

    return [...templates].sort((a, b) => {
      let aValue: any = a[sortBy as keyof TemplatePerformance];
      let bValue: any = b[sortBy as keyof TemplatePerformance];

      // Handle date sorting
      if (aValue instanceof Date && bValue instanceof Date) {
        aValue = aValue.getTime();
        bValue = bValue.getTime();
      }

      // Handle string sorting
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [templates, sortBy, sortDirection]);

  // Handle sort change
  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortDirection('desc');
    }
    onSortChange(field);
  };

  // Get performance color based on rate
  const getPerformanceColor = (rate: number, type: 'open' | 'click' | 'conversion') => {
    let threshold: number;
    
    switch (type) {
      case 'open':
        threshold = 25; // 25% is good for open rate
        break;
      case 'click':
        threshold = 3; // 3% is good for click rate
        break;
      case 'conversion':
        threshold = 1; // 1% is good for conversion rate
        break;
      default:
        threshold = 10;
    }

    if (rate >= threshold * 1.5) return theme.palette.success.main;
    if (rate >= threshold) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  // Get performance label
  const getPerformanceLabel = (rate: number, type: 'open' | 'click' | 'conversion') => {
    let threshold: number;
    
    switch (type) {
      case 'open':
        threshold = 25;
        break;
      case 'click':
        threshold = 3;
        break;
      case 'conversion':
        threshold = 1;
        break;
      default:
        threshold = 10;
    }

    if (rate >= threshold * 1.5) return 'Excellent';
    if (rate >= threshold) return 'Good';
    if (rate >= threshold * 0.5) return 'Fair';
    return 'Poor';
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Format time
  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  // Get trend indicator
  const getTrendIndicator = (current: number, previous: number) => {
    if (current > previous) {
      return <TrendingUpIcon color="success" fontSize="small" />;
    } else if (current < previous) {
      return <TrendingDownIcon color="error" fontSize="small" />;
    }
    return null;
  };

  if (!templates || templates.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '200px',
          bgcolor: 'grey.50',
          borderRadius: 1
        }}
      >
        <Typography variant="body1" color="text.secondary">
          No template performance data available
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} elevation={1}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
            <TableCell>
              <TableSortLabel
                active={sortBy === 'templateName'}
                direction={sortBy === 'templateName' ? sortDirection : 'asc'}
                onClick={() => handleSort('templateName')}
              >
                Template Name
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={sortBy === 'templateType'}
                direction={sortBy === 'templateType' ? sortDirection : 'asc'}
                onClick={() => handleSort('templateType')}
              >
                Type
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortBy === 'totalSent'}
                direction={sortBy === 'totalSent' ? sortDirection : 'asc'}
                onClick={() => handleSort('totalSent')}
              >
                Sent
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortBy === 'openRate'}
                direction={sortBy === 'openRate' ? sortDirection : 'asc'}
                onClick={() => handleSort('openRate')}
              >
                Open Rate
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortBy === 'clickRate'}
                direction={sortBy === 'clickRate' ? sortDirection : 'asc'}
                onClick={() => handleSort('clickRate')}
              >
                Click Rate
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortBy === 'conversionRate'}
                direction={sortBy === 'conversionRate' ? sortDirection : 'asc'}
                onClick={() => handleSort('conversionRate')}
              >
                Conversion Rate
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortBy === 'revenuePerEmail'}
                direction={sortBy === 'revenuePerEmail' ? sortDirection : 'asc'}
                onClick={() => handleSort('revenuePerEmail')}
              >
                Revenue/Email
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortBy === 'lastUsed'}
                direction={sortBy === 'lastUsed' ? sortDirection : 'asc'}
                onClick={() => handleSort('lastUsed')}
              >
                Last Used
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedTemplates.map((template) => (
            <TableRow
              key={template.templateId}
              hover
              sx={{
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                  cursor: 'pointer'
                }
              }}
              onClick={() => onTemplateSelect(template.templateId)}
            >
              <TableCell>
                <Box>
                  <Typography variant="body2" fontWeight="medium">
                    {template.templateName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ID: {template.templateId}
                  </Typography>
                </Box>
              </TableCell>
              
              <TableCell>
                <Chip
                  label={template.templateType}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              </TableCell>
              
              <TableCell align="right">
                <Typography variant="body2" fontWeight="medium">
                  {template.totalSent.toLocaleString()}
                </Typography>
              </TableCell>
              
              <TableCell align="right">
                <Box display="flex" flexDirection="column" alignItems="flex-end">
                  <Typography variant="body2" fontWeight="medium">
                    {template.openRate.toFixed(1)}%
                  </Typography>
                  <Chip
                    label={getPerformanceLabel(template.openRate, 'open')}
                    size="small"
                    sx={{
                      backgroundColor: `${getPerformanceColor(template.openRate, 'open')}20`,
                      color: getPerformanceColor(template.openRate, 'open'),
                      fontSize: '0.7rem',
                      height: 20
                    }}
                  />
                </Box>
              </TableCell>
              
              <TableCell align="right">
                <Box display="flex" flexDirection="column" alignItems="flex-end">
                  <Typography variant="body2" fontWeight="medium">
                    {template.clickRate.toFixed(1)}%
                  </Typography>
                  <Chip
                    label={getPerformanceLabel(template.clickRate, 'click')}
                    size="small"
                    sx={{
                      backgroundColor: `${getPerformanceColor(template.clickRate, 'click')}20`,
                      color: getPerformanceColor(template.clickRate, 'click'),
                      fontSize: '0.7rem',
                      height: 20
                    }}
                  />
                </Box>
              </TableCell>
              
              <TableCell align="right">
                <Box display="flex" flexDirection="column" alignItems="flex-end">
                  <Typography variant="body2" fontWeight="medium">
                    {template.conversionRate.toFixed(1)}%
                  </Typography>
                  <Chip
                    label={getPerformanceLabel(template.conversionRate, 'conversion')}
                    size="small"
                    sx={{
                      backgroundColor: `${getPerformanceColor(template.conversionRate, 'conversion')}20`,
                      color: getPerformanceColor(template.conversionRate, 'conversion'),
                      fontSize: '0.7rem',
                      height: 20
                    }}
                  />
                </Box>
              </TableCell>
              
              <TableCell align="right">
                <Typography variant="body2" fontWeight="medium" color="success.main">
                  {formatCurrency(template.revenuePerEmail)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total: {formatCurrency(template.totalRevenue)}
                </Typography>
              </TableCell>
              
              <TableCell align="right">
                <Typography variant="body2">
                  {template.lastUsed.toLocaleDateString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {template.usageFrequency} times
                </Typography>
              </TableCell>
              
              <TableCell align="center">
                <Box display="flex" gap={1} justifyContent="center">
                  <Tooltip title="View Template">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Navigate to template view
                      }}
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Edit Template">
                    <IconButton
                      size="small"
                      color="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Navigate to template editor
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Detailed Analytics">
                    <IconButton
                      size="small"
                      color="info"
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Show detailed analytics modal
                      }}
                    >
                      <AnalyticsIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TemplatePerformanceTable;
