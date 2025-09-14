import React, { useState, useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  Avatar,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  useTheme,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  OpenInBrowser as OpenIcon,
  Mouse as ClickIcon,
  Payment as PaymentIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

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

interface CustomerEngagementMatrixProps {
  customers: CustomerEngagement[];
  onCustomerSelect: (customerId: number) => void;
}

type SortField = 'customerName' | 'openRate' | 'clickRate' | 'conversionRate' | 'lastEngagement' | 'totalEmails';
type SortDirection = 'asc' | 'desc';

const CustomerEngagementMatrix: React.FC<CustomerEngagementMatrixProps> = ({
  customers,
  onCustomerSelect
}) => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [engagementFilter, setEngagementFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('openRate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [viewMode, setViewMode] = useState<'matrix' | 'table'>('matrix');

  // Filter and sort customers
  const filteredAndSortedCustomers = useMemo(() => {
    let filtered = customers.filter(customer => {
      const matchesSearch = customer.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesEngagement = engagementFilter === 'all' || customer.engagementLevel === engagementFilter;
      return matchesSearch && matchesEngagement;
    });

    // Sort customers
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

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

    return filtered;
  }, [customers, searchTerm, engagementFilter, sortField, sortDirection]);

  // Get engagement level color
  const getEngagementColor = (level: string) => {
    switch (level) {
      case 'high':
        return theme.palette.success.main;
      case 'medium':
        return theme.palette.warning.main;
      case 'low':
        return theme.palette.error.main;
      case 'none':
        return theme.palette.grey[500];
      default:
        return theme.palette.grey[500];
    }
  };

  // Get engagement level label
  const getEngagementLabel = (level: string) => {
    switch (level) {
      case 'high':
        return 'High Engagement';
      case 'medium':
        return 'Medium Engagement';
      case 'low':
        return 'Low Engagement';
      case 'none':
        return 'No Engagement';
      default:
        return 'Unknown';
    }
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

  // Handle sort change
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Get engagement score
  const getEngagementScore = (customer: CustomerEngagement) => {
    const openScore = customer.openRate * 0.4;
    const clickScore = customer.clickRate * 0.3;
    const conversionScore = customer.conversionRate * 0.3;
    return openScore + clickScore + conversionScore;
  };

  // Matrix view component
  const MatrixView = () => (
    <Grid container spacing={2}>
      {filteredAndSortedCustomers.map((customer) => (
        <Grid key={customer.customerId} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <Card
            elevation={2}
            sx={{
              height: '100%',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.shadows[8]
              }
            }}
            onClick={() => onCustomerSelect(customer.customerId)}
          >
            <CardContent sx={{ p: 2 }}>
              {/* Customer Header */}
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Avatar sx={{ bgcolor: getEngagementColor(customer.engagementLevel) }}>
                  {customer.customerName.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" fontWeight="medium" noWrap>
                    {customer.customerName}
                  </Typography>
                  <Chip
                    label={getEngagementLabel(customer.engagementLevel)}
                    size="small"
                    sx={{
                      backgroundColor: `${getEngagementColor(customer.engagementLevel)}20`,
                      color: getEngagementColor(customer.engagementLevel),
                      fontSize: '0.7rem',
                      height: 20
                    }}
                  />
                </Box>
              </Box>

              {/* Engagement Metrics */}
              <Box mb={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="caption" color="text.secondary">
                    Open Rate
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {customer.openRate.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(customer.openRate, 100)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: theme.palette.grey[200],
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: theme.palette.info.main
                    }
                  }}
                />
              </Box>

              <Box mb={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="caption" color="text.secondary">
                    Click Rate
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {customer.clickRate.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(customer.clickRate * 10, 100)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: theme.palette.grey[200],
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: theme.palette.warning.main
                    }
                  }}
                />
              </Box>

              <Box mb={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="caption" color="text.secondary">
                    Conversion Rate
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {customer.conversionRate.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(customer.conversionRate * 20, 100)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: theme.palette.grey[200],
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: theme.palette.success.main
                    }
                  }}
                />
              </Box>

              {/* Additional Info */}
              <Box
                sx={{
                  p: 1,
                  backgroundColor: theme.palette.grey[50],
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                  <Typography variant="caption" color="text.secondary">
                    Total Emails:
                  </Typography>
                  <Typography variant="caption" fontWeight="medium">
                    {customer.totalEmails}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary">
                    Last Engagement:
                  </Typography>
                  <Typography variant="caption" fontWeight="medium">
                    {customer.lastEngagement.toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  // Table view component
  const TableView = () => (
    <TableContainer component={Paper} elevation={1}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
            <TableCell>
              <TableSortLabel
                active={sortField === 'customerName'}
                direction={sortField === 'customerName' ? sortDirection : 'asc'}
                onClick={() => handleSort('customerName')}
              >
                Customer Name
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <TableSortLabel
                active={sortField === 'openRate'}
                direction={sortField === 'openRate' ? sortDirection : 'asc'}
                onClick={() => handleSort('openRate')}
              >
                Open Rate
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <TableSortLabel
                active={sortField === 'clickRate'}
                direction={sortField === 'clickRate' ? sortDirection : 'asc'}
                onClick={() => handleSort('clickRate')}
              >
                Click Rate
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <TableSortLabel
                active={sortField === 'conversionRate'}
                direction={sortField === 'conversionRate' ? sortDirection : 'asc'}
                onClick={() => handleSort('conversionRate')}
              >
                Conversion Rate
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <TableSortLabel
                active={sortField === 'totalEmails'}
                direction={sortField === 'totalEmails' ? sortDirection : 'asc'}
                onClick={() => handleSort('totalEmails')}
              >
                Total Emails
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <TableSortLabel
                active={sortField === 'lastEngagement'}
                direction={sortField === 'lastEngagement' ? sortDirection : 'asc'}
                onClick={() => handleSort('lastEngagement')}
              >
                Last Engagement
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">Engagement Level</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredAndSortedCustomers.map((customer) => (
            <TableRow
              key={customer.customerId}
              hover
              sx={{
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: theme.palette.action.hover
                }
              }}
              onClick={() => onCustomerSelect(customer.customerId)}
            >
              <TableCell>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    sx={{
                      bgcolor: getEngagementColor(customer.engagementLevel),
                      width: 32,
                      height: 32
                    }}
                  >
                    {customer.customerName.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2" fontWeight="medium">
                    {customer.customerName}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2" fontWeight="medium">
                  {customer.openRate.toFixed(1)}%
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2" fontWeight="medium">
                  {customer.clickRate.toFixed(1)}%
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2" fontWeight="medium">
                  {customer.conversionRate.toFixed(1)}%
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2">
                  {customer.totalEmails}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2">
                  {customer.lastEngagement.toLocaleDateString()}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Chip
                  label={getEngagementLabel(customer.engagementLevel)}
                  size="small"
                  sx={{
                    backgroundColor: `${getEngagementColor(customer.engagementLevel)}20`,
                    color: getEngagementColor(customer.engagementLevel),
                    fontSize: '0.7rem'
                  }}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box>
      {/* Controls */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" gap={2} alignItems="center">
          <TextField
            size="small"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
            sx={{ minWidth: 250 }}
          />

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Engagement Level</InputLabel>
            <Select
              value={engagementFilter}
              onChange={(e) => setEngagementFilter(e.target.value)}
              label="Engagement Level"
            >
              <MenuItem value="all">All Levels</MenuItem>
              <MenuItem value="high">High Engagement</MenuItem>
              <MenuItem value="medium">Medium Engagement</MenuItem>
              <MenuItem value="low">Low Engagement</MenuItem>
              <MenuItem value="none">No Engagement</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box display="flex" gap={1}>
          <Tooltip title="Matrix View">
            <IconButton
              size="small"
              color={viewMode === 'matrix' ? 'primary' : 'default'}
              onClick={() => setViewMode('matrix')}
            >
              <GridIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Table View">
            <IconButton
              size="small"
              color={viewMode === 'table' ? 'primary' : 'default'}
              onClick={() => setViewMode('table')}
            >
              <TableIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Summary Stats */}
      <Box display="flex" gap={3} mb={3} flexWrap="wrap">
        <Paper sx={{ p: 2, minWidth: 150 }}>
          <Typography variant="h6" color="primary">
            {filteredAndSortedCustomers.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total Customers
          </Typography>
        </Paper>
        
        <Paper sx={{ p: 2, minWidth: 150 }}>
          <Typography variant="h6" color="success.main">
            {filteredAndSortedCustomers.filter(c => c.engagementLevel === 'high').length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            High Engagement
          </Typography>
        </Paper>
        
        <Paper sx={{ p: 2, minWidth: 150 }}>
          <Typography variant="h6" color="warning.main">
            {filteredAndSortedCustomers.filter(c => c.engagementLevel === 'medium').length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Medium Engagement
          </Typography>
        </Paper>
        
        <Paper sx={{ p: 2, minWidth: 150 }}>
          <Typography variant="h6" color="error.main">
            {filteredAndSortedCustomers.filter(c => c.engagementLevel === 'low' || c.engagementLevel === 'none').length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Low/No Engagement
          </Typography>
        </Paper>
      </Box>

      {/* Content */}
      {filteredAndSortedCustomers.length === 0 ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
            backgroundColor: theme.palette.grey[50],
            borderRadius: 1
          }}
        >
          <Typography variant="body1" color="text.secondary">
            No customers match the current filters
          </Typography>
        </Box>
      ) : (
        viewMode === 'matrix' ? <MatrixView /> : <TableView />
      )}
    </Box>
  );
};

// Icons for view mode toggle
const GridIcon = () => (
  <Box display="flex" flexWrap="wrap" gap={0.5} width={16} height={16}>
    <Box width={6} height={6} bgcolor="currentColor" borderRadius={0.5} />
    <Box width={6} height={6} bgcolor="currentColor" borderRadius={0.5} />
    <Box width={6} height={6} bgcolor="currentColor" borderRadius={0.5} />
    <Box width={6} height={6} bgcolor="currentColor" borderRadius={0.5} />
  </Box>
);

const TableIcon = () => (
  <Box display="flex" flexDirection="column" gap={0.5} width={16} height={16}>
    <Box width="100%" height={2} bgcolor="currentColor" borderRadius={0.5} />
    <Box width="100%" height={2} bgcolor="currentColor" borderRadius={0.5} />
    <Box width="100%" height={2} bgcolor="currentColor" borderRadius={0.5} />
    <Box width="100%" height={2} bgcolor="currentColor" borderRadius={0.5} />
  </Box>
);

export default CustomerEngagementMatrix;
