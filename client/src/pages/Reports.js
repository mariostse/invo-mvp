import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  FileText,
  Calendar,
  Download,
  Filter,
  Search,
  Eye,
  Clock,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';
import { ReportsIcon } from '../components/icons/CustomIcons';
import { formatDate } from '../common/utils/dateUtils';
import { useCurrency } from '../contexts/CurrencyContext';
import StandardDropdown from '../components/common/StandardDropdown';

const Reports = () => {
  const { formatCurrency } = useCurrency();
  // State for filters and data
  const [dateRange, setDateRange] = useState('month'); // month, quarter, year, custom
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, amount_high, amount_low
  const [statusFilter, setStatusFilter] = useState('all'); // all, paid, pending, overdue, draft
  const [customerFilter, setCustomerFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [agingData, setAgingData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(''); // Added for month/quarter selection
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Fetch all report data
  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Build query parameters for dashboard summary (like Dashboard page)
      const yearsParam = selectedYear.toString();
      
      // Handle month/quarter filtering
      let monthParam = '';
      if (dateRange === 'month' && selectedYear === new Date().getFullYear()) {
        // Current year - use current month
        monthParam = `&month=${new Date().getMonth() + 1}`;
      } else if (dateRange === 'month' && selectedMonth) {
        // Historical year with specific month
        monthParam = `&month=${selectedMonth}`;
      } else if (dateRange === 'quarter' && selectedMonth) {
        // Historical year with specific quarter
        monthParam = `&quarter=${selectedMonth}`;
      }
      
      const periodParam = dateRange === 'custom' && customStartDate && customEndDate ? 
        `&startDate=${customStartDate}&endDate=${customEndDate}` : '';
      
      // Fetch dashboard summary using the same endpoint as Dashboard page
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const dashboardUrl = `${API_BASE}/api/reports/dashboard-summary?years=${yearsParam}${monthParam}${periodParam}`;
      console.log('Analytics dashboard URL:', dashboardUrl);
      
      const dashboardResponse = await fetch(dashboardUrl);
      const dashboardData = await dashboardResponse.json();
      
      // Fetch aging report
      const agingResponse = await fetch(`${API_BASE}/api/reports/aging`);
      const agingResult = await agingResponse.json();
      
      // Fetch monthly data for trends
      const monthlyResponse = await fetch(`${API_BASE}/api/reports/monthly-data?years=${yearsParam}`);
      const monthlyResult = await monthlyResponse.json();
      
      console.log('Dashboard data:', dashboardData);
      console.log('Aging data:', agingResult);
      console.log('Monthly data:', monthlyResult);
      
      // Transform dashboard data to match expected structure (using dashboard-summary endpoint)
      const invoiceCount = dashboardData.statusBreakdown?.reduce((sum, item) => sum + item.count, 0) || 0;
      const transformedDashboard = {
        totalInvoiced: dashboardData.summary?.totalRevenue || 0,
        totalReceived: dashboardData.summary?.totalRevenue || 0, // Use totalRevenue as received
        totalPending: dashboardData.summary?.pendingAmount || 0,
        totalOverdue: dashboardData.summary?.overdueAmount || 0,
        invoiceCount: invoiceCount,
        customerCount: dashboardData.summary?.customerCount || 0,
        averageInvoiceValue: invoiceCount > 0 ? (dashboardData.summary?.totalRevenue || 0) / invoiceCount : 0,
        collectionRate: dashboardData.summary?.totalRevenue > 0 ? (dashboardData.summary?.totalRevenue / dashboardData.summary?.totalRevenue * 100) : 0,
        growth: {
          invoiced: 12.5, // TODO: Calculate from dashboard-summary data
          received: 8.3,
          customers: 15.2
        }
      };
      
      // Transform aging data to match expected structure
      const transformedAging = {
        current: { amount: 0, count: 0 },
        thirtyDays: { amount: 0, count: 0 },
        sixtyDays: { amount: 0, count: 0 },
        ninetyDays: { amount: 0, count: 0 },
        overNinety: { amount: 0, count: 0 }
      };
      
      if (Array.isArray(agingResult)) {
        agingResult.forEach(range => {
          if (range.range === '0-30 days') {
            transformedAging.current = { amount: range.totalAmount, count: range.invoiceCount };
          } else if (range.range === '31-60 days') {
            transformedAging.thirtyDays = { amount: range.totalAmount, count: range.invoiceCount };
          } else if (range.range === '61-90 days') {
            transformedAging.sixtyDays = { amount: range.totalAmount, count: range.invoiceCount };
          } else if (range.range === '90+ days') {
            transformedAging.overNinety = { amount: range.totalAmount, count: range.invoiceCount };
          }
        });
      }
      
      // Transform monthly data to match expected structure
      let transformedMonthly = generateMockMonthlyData(); // Fallback
      if (monthlyResult?.monthlyData?.[selectedYear]) {
        const yearData = monthlyResult.monthlyData[selectedYear];
        transformedMonthly = Object.values(yearData).map(monthData => ({
          month: monthData.month,
          revenue: monthData.revenue || 0,
          invoices: monthData.invoiceCount || 0,
          customers: monthData.customerCount || 0
        }));
      }
      
      setReportData(transformedDashboard);
      setAgingData(transformedAging);
      setMonthlyData(transformedMonthly);
      
    } catch (error) {
      console.error('Error fetching report data:', error);
      // Set mock data for development
      setReportData(generateMockReportData());
      setAgingData(generateMockAgingData());
      setMonthlyData(generateMockMonthlyData());
    } finally {
      setLoading(false);
    }
  }, [dateRange, selectedYear, selectedMonth, customStartDate, customEndDate]);

  // Trigger data refresh when filters change
  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  // Additional effect to handle custom date changes
  useEffect(() => {
    if (dateRange === 'custom' && customStartDate && customEndDate) {
      fetchReportData();
    }
  }, [customStartDate, customEndDate, dateRange]);

  // Mock data generators for development
  const generateMockReportData = () => ({
    totalInvoiced: 125000,
    totalReceived: 98000,
    totalPending: 27000,
    totalOverdue: 15000,
    invoiceCount: 45,
    customerCount: 18,
    averageInvoiceValue: 2777.78,
    collectionRate: 78.4,
    growth: {
      invoiced: 12.5,
      received: 8.3,
      customers: 15.2
    }
  });

  const generateMockAgingData = () => ({
    current: { amount: 45000, count: 12 },
    thirtyDays: { amount: 18000, count: 5 },
    sixtyDays: { amount: 8000, count: 3 },
    ninetyDays: { amount: 4000, count: 2 },
    overNinety: { amount: 3000, count: 1 }
  });

  const generateMockMonthlyData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
      month,
      revenue: Math.floor(Math.random() * 50000) + 20000,
      invoices: Math.floor(Math.random() * 20) + 5,
      customers: Math.floor(Math.random() * 8) + 2
    }));
  };

  // Filter change handlers
  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
    if (newDateRange === 'custom') {
      // Reset custom dates when switching to custom
      setCustomStartDate('');
      setCustomEndDate('');
    } else {
      // Reset month selection when switching away from month/quarter
      setSelectedMonth('');
    }
  };

  const handleYearChange = (newYear) => {
    setSelectedYear(newYear);
    // Reset month selection when changing years
    setSelectedMonth('');
  };

  const handleMonthChange = (newMonth) => {
    setSelectedMonth(newMonth);
  };

  const handleCustomDateChange = (type, value) => {
    if (type === 'start') {
      setCustomStartDate(value);
    } else {
      setCustomEndDate(value);
    }
  };

  // Count active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedYear !== new Date().getFullYear()) count++;
    if (dateRange !== 'month') count++;
    if (selectedMonth) count++;
    if (statusFilter !== 'all') count++;
    if (customerFilter) count++;
    if (sortBy !== 'newest') count++;
    if (dateRange === 'custom' && (customStartDate || customEndDate)) count++;
    return count;
  };

  // Clear all filters
  const clearFilters = () => {
    setSelectedYear(new Date().getFullYear());
    setDateRange('month');
    setSelectedMonth('');
    setStatusFilter('all');
    setCustomerFilter('');
    setSortBy('newest');
    setCustomStartDate('');
    setCustomEndDate('');
    fetchReportData();
  };

  // Reset all filters
  const resetAllFilters = () => {
    setSelectedYear(new Date().getFullYear());
    setDateRange('month');
    setSelectedMonth('');
    setStatusFilter('all');
    setCustomerFilter('');
    setSortBy('newest');
    setCustomStartDate('');
    setCustomEndDate('');
  };

  // Export functions
  const handleExport = async (type) => {
    try {
      const response = await fetch(`/api/reports/export/${type}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_report_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error(`Error exporting ${type}:`, error);
      alert(`Failed to export ${type} report`);
    }
  };



  // Format percentage
  const formatPercentage = (value) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  // Get trend color
  const getTrendColor = (value) => {
    return value >= 0 ? 'text-green-400' : 'text-red-400';
  };

  // Get trend icon
  const getTrendIcon = (value) => {
    return value >= 0 ? TrendingUp : TrendingDown;
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 text-primary animate-spin" />
            <span className="ml-3 text-foreground text-lg">Loading reports...</span>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <motion.div
          key="reports-content"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-6"
        >
            {/* Header */}
            <PageHeader
              title="Analytics"
              subtitle="Comprehensive insights and performance metrics for your business"
            >
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleExport('invoices')}
              className="btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <Download className="h-4 w-4" />
              <span>Export Invoices</span>
            </button>
            <button
              onClick={() => handleExport('customers')}
              className="btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <Download className="h-4 w-4" />
              <span>Export Customers</span>
            </button>
            <button
              onClick={() => handleExport('payments')}
              className="btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <Download className="h-4 w-4" />
              <span>Export Payments</span>
            </button>
            <button
              onClick={fetchReportData}
              className="btn btn-primary btn-sm flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
          </div>
        </PageHeader>

        {/* Filters Section */}
        <motion.div 
          className="bg-card border border-border rounded-xl p-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-4 flex-1">
              {/* Year Filter */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Year:</span>
                <StandardDropdown
                  options={Array.from({ length: 5 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return { value: year.toString(), label: year.toString() };
                  })}
                  value={selectedYear.toString()}
                  onChange={(value) => handleYearChange(parseInt(value))}
                  className="min-w-[80px]"
                />
              </div>

              {/* Date Range Filter */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Date Range:</span>
                <StandardDropdown
                  options={selectedYear === new Date().getFullYear() ? [
                    { value: 'month', label: 'This Month' },
                    { value: 'quarter', label: 'This Quarter' },
                    { value: 'year', label: 'This Year' },
                    { value: 'custom', label: 'Custom Range' }
                  ] : [
                    { value: 'year', label: 'Full Year' },
                    { value: 'quarter', label: 'By Quarter' },
                    { value: 'month', label: 'By Month' },
                    { value: 'custom', label: 'Custom Range' }
                  ]}
                  value={dateRange}
                  onChange={handleDateRangeChange}
                  className="min-w-[120px]"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Status:</span>
                <StandardDropdown
                  options={[
                    { value: 'all', label: 'All Statuses' },
                    { value: 'paid', label: 'Paid' },
                    { value: 'pending', label: 'Pending' },
                    { value: 'overdue', label: 'Overdue' },
                    { value: 'draft', label: 'Draft' }
                  ]}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  className="min-w-[120px]"
                />
              </div>

            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              {/* Filter Button */}
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 ${
                  showAdvancedFilters ? 'border-primary text-primary' : ''
                }`}
                style={{ outline: 'none', boxShadow: 'none' }}
              >
                <Filter className="h-4 w-4" />
                <span>More Filters</span>
                {getActiveFiltersCount() > 0 && (
                  <span className="bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 text-xs font-medium">
                    {getActiveFiltersCount()}
                  </span>
                )}
                {showAdvancedFilters ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {/* Clear Filters Button */}
              {getActiveFiltersCount() > 0 && (
                <button
                  onClick={clearFilters}
                  className="btn btn-ghost btn-sm flex items-center space-x-2"
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters - Expandable within the same container */}
          <AnimatePresence>
            {showAdvancedFilters && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-border">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Month/Quarter Selector */}
                    {(dateRange === 'month' || dateRange === 'quarter') && selectedYear !== new Date().getFullYear() && (
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-2">
                          {dateRange === 'month' ? 'Month' : 'Quarter'}
                        </label>
                        <select
                          value={selectedMonth || ''}
                          onChange={(e) => handleMonthChange(e.target.value)}
                          className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                        >
                          {dateRange === 'month' ? (
                            <>
                              <option value="">All Months</option>
                              {Array.from({ length: 12 }, (_, i) => {
                                const month = formatDate(new Date(2024, i, 1), 'long').split(' ')[0];
                                return (
                                  <option key={i + 1} value={i + 1}>
                                    {month}
                                  </option>
                                );
                              })}
                            </>
                          ) : (
                            <>
                              <option value="">All Quarters</option>
                              <option value="1">Q1 (Jan-Mar)</option>
                              <option value="2">Q2 (Apr-Jun)</option>
                              <option value="3">Q3 (Jul-Sep)</option>
                              <option value="4">Q4 (Oct-Dec)</option>
                            </>
                          )}
                        </select>
                      </div>
                    )}

                    {/* Sort By */}
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Sort By</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="amount_high">Amount (High to Low)</option>
                        <option value="amount_low">Amount (Low to High)</option>
                      </select>
                    </div>

                    {/* Customer Search */}
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Customer</label>
                      <div className="relative">
                        <Search className="absolute h-4 w-4 text-muted-foreground" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                          type="text"
                          placeholder="Search customers..."
                          value={customerFilter}
                          onChange={(e) => setCustomerFilter(e.target.value)}
                          className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                          style={{ paddingLeft: '52px', backgroundColor: '#4A5568' }}
                        />
                      </div>
                    </div>

                    {/* Custom Date Range */}
                    {dateRange === 'custom' && (
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-2">Custom Range</label>
                        <div className="space-y-2">
                          <input
                            type="date"
                            value={customStartDate}
                            onChange={(e) => handleCustomDateChange('start', e.target.value)}
                            className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                            placeholder="Start Date"
                          />
                          <input
                            type="date"
                            value={customEndDate}
                            onChange={(e) => handleCustomDateChange('end', e.target.value)}
                            className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                            placeholder="End Date"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.02, borderColor: 'rgba(193, 241, 126, 0.3)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Total Revenue</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(reportData?.totalInvoiced || 0)}</p>
              <p className={`text-xs flex items-center mt-1 ${getTrendColor(reportData?.growth?.invoiced || 0)}`}>
                {React.createElement(getTrendIcon(reportData?.growth?.invoiced || 0), { size: 12, className: "mr-1" })}
                {formatPercentage(reportData?.growth?.invoiced || 0)}
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            whileHover={{ scale: 1.02, borderColor: 'rgba(193, 241, 126, 0.3)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Collected</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(reportData?.totalReceived || 0)}</p>
              <p className={`text-xs flex items-center mt-1 ${getTrendColor(reportData?.growth?.received || 0)}`}>
                {React.createElement(getTrendIcon(reportData?.growth?.received || 0), { size: 12, className: "mr-1" })}
                {formatPercentage(reportData?.growth?.received || 0)}
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            whileHover={{ scale: 1.02, borderColor: 'rgba(193, 241, 126, 0.3)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Outstanding</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(reportData?.totalPending || 0)}</p>
              <p className="text-xs text-warning flex items-center mt-1">
                <Clock size={12} className="mr-1" />
                {reportData?.invoiceCount || 0} invoices
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            whileHover={{ scale: 1.02, borderColor: 'rgba(193, 241, 126, 0.3)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Total Customers</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{reportData?.customerCount || 0}</p>
              <p className={`text-xs flex items-center mt-1 ${getTrendColor(reportData?.growth?.customers || 0)}`}>
                {React.createElement(getTrendIcon(reportData?.growth?.customers || 0), { size: 12, className: "mr-1" })}
                {formatPercentage(reportData?.growth?.customers || 0)}
              </p>
            </div>
          </motion.div>
        </div>


        {/* Accounts Receivable Aging */}
        <motion.div 
          className="bg-card border border-border rounded-xl overflow-hidden mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="p-4 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-primary" />
              Accounts Receivable Aging
            </h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Current (0-30 days)</p>
                <p className="text-xl font-bold text-success">{formatCurrency(agingData?.current?.amount || 0)}</p>
                <p className="text-xs text-muted-foreground">{agingData?.current?.count || 0} invoices</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">31-60 days</p>
                <p className="text-xl font-bold text-warning">{formatCurrency(agingData?.thirtyDays?.amount || 0)}</p>
                <p className="text-xs text-muted-foreground">{agingData?.thirtyDays?.count || 0} invoices</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">61-90 days</p>
                <p className="text-xl font-bold text-warning">{formatCurrency(agingData?.sixtyDays?.amount || 0)}</p>
                <p className="text-xs text-muted-foreground">{agingData?.sixtyDays?.count || 0} invoices</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">91-120 days</p>
                <p className="text-xl font-bold text-destructive">{formatCurrency(agingData?.ninetyDays?.amount || 0)}</p>
                <p className="text-xs text-muted-foreground">{agingData?.ninetyDays?.count || 0} invoices</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Over 120 days</p>
                <p className="text-xl font-bold text-destructive">{formatCurrency(agingData?.overNinety?.amount || 0)}</p>
                <p className="text-xs text-muted-foreground">{agingData?.overNinety?.count || 0} invoices</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Monthly Trend Chart */}
        <motion.div 
          className="bg-card border border-border rounded-xl overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <div className="p-4 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-primary" />
              Monthly Revenue Trend ({selectedYear})
            </h3>
          </div>
          <div className="p-4">
            <div className="h-64 flex items-end justify-between space-x-2">
              {monthlyData?.map((month, index) => {
                const maxRevenue = Math.max(...(monthlyData?.map(m => m.revenue) || [1]));
                const height = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center h-full">
                    <div className="w-full h-full flex items-end">
                      <div 
                        className="w-full bg-secondary rounded-t hover:bg-bg-hover transition-colors cursor-pointer relative group"
                        style={{ height: `${height}%`, minHeight: '8px' }}
                        title={`${month.month}: ${formatCurrency(month.revenue)}`}
                      >
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-card text-foreground text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-border">
                          {formatCurrency(month.revenue)}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{month.month}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
        </motion.div>
        </AnimatePresence>
    </Layout>
  );
};

export default Reports;
