import React, { useState, useEffect, useCallback } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  AlertCircle, 
  Download, 
  Users,
  FileText,
  CreditCard,
  MoreVertical,
  Clock
} from 'lucide-react';
import { DashboardIcon } from '../components/icons/CustomIcons';
import { motion, AnimatePresence } from 'motion/react';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { SkeletonDashboardCard, SkeletonChart, SkeletonTable } from '../components/Skeleton';
import { useCurrency } from '../contexts/CurrencyContext';
import { formatDate } from '../common/utils/dateUtils';
import Select from '../common/components/ui/Select';
import StandardDropdown from '../components/common/StandardDropdown';

// Countdown Animation Component for smooth value transitions
const CountdownValue = ({ value, format = 'currency', className = '' }) => {
  const { formatCurrency, selectedCurrency } = useCurrency();
  const [displayValue, setDisplayValue] = useState(value);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (value !== displayValue) {
      setIsAnimating(true);
      
      // Animate from current to new value
      const startValue = displayValue;
      const endValue = value;
      const duration = 800; // Animation duration in ms
      const steps = 30; // Number of animation steps
      const stepDuration = duration / steps;
      const increment = (endValue - startValue) / steps;
      
      let currentStep = 0;
      const timer = setInterval(() => {
        currentStep++;
        const currentValue = startValue + (increment * currentStep);
        
        if (currentStep >= steps) {
          setDisplayValue(endValue);
          setIsAnimating(false);
          clearInterval(timer);
        } else {
          setDisplayValue(currentValue);
        }
      }, stepDuration);
      
      return () => clearInterval(timer);
    }
  }, [value, displayValue]);

  const formatValue = (val) => {
    if (format === 'currency') {
      return formatCurrency(val);
    } else if (format === 'number') {
      return new Intl.NumberFormat('en-GB').format(val || 0);
    }
    return val;
  };

  return (
    <motion.span
      className={`${className} ${isAnimating ? 'text-[#96ff01]' : ''}`}
      animate={isAnimating ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 0.2, repeat: isAnimating ? Infinity : 0 }}
    >
      {formatValue(displayValue)}
    </motion.span>
  );
};

// Beautiful Bar Chart Component
  const BarChart = ({ data, color = 'lime', isDailyView = false, formatCurrency }) => {
    const [hoveredBar, setHoveredBar] = useState(null);
    const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

    // Ensure data is properly sorted by month order
    const sortedData = data ? [...data].sort((a, b) => {
      const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month);
    }) : [];

    // Debug: Log the sorted data to see what we're working with
    console.log('BarChart received data:', data);
    console.log('Sorted data:', sortedData.map((item, index) => `${index}: ${item.month} = ${item.value}`));

    if (!sortedData || sortedData.length === 0) {
      return (
        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <div className="text-2xl mb-2">📊</div>
            <div>No data available</div>
          </div>
        </div>
      );
    }

  const maxValue = Math.max(...sortedData.map(d => d.value)) || 1;
  const minValue = Math.min(...sortedData.map(d => d.value)) || 0;
  const range = maxValue - minValue || 1;
  
  // Use actual pixel dimensions for better responsiveness
  const width = Math.max(800, Math.min(1400, sortedData.length * 50)); // Increased width to fit all bars
  const height = 350; // Increased height for taller bars
  
  const barWidth = Math.max(20, Math.min(35, width / sortedData.length - 2)); // Wider bars with better spacing
  const barSpacing = (width - (sortedData.length * barWidth)) / (sortedData.length + 1);

  const colorConfig = {
    lime: {
      fill: '#96ff01',
      hover: '#7acc00',
      glow: 'rgba(150, 255, 1, 0.4)'
    },
    blue: {
      fill: '#3b82f6',
      hover: '#2563eb',
      glow: 'rgba(59, 130, 246, 0.4)'
    }
  };

  const colors = colorConfig[color] || colorConfig.lime;

  return (
    <div className="w-full h-full relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full absolute inset-0"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Gradient Definition */}
        <defs>
          <linearGradient id={`barGradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={colors.fill} stopOpacity="0.9" />
            <stop offset="100%" stopColor={colors.fill} stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {[0, 70, 140, 210, 280, 350].map(y => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2={width}
            y2={y}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.5"
          />
        ))}

        {/* Bars */}
        {sortedData.map((item, index) => {
          // Calculate bar position - EXACT same calculation as labels
          const totalBarWidth = sortedData.length * barWidth;
          const totalSpacing = width - totalBarWidth;
          const spacingPerBar = totalSpacing / (sortedData.length + 1);
          
          // Calculate bar center position (same as label center)
          const barCenter = spacingPerBar + index * (barWidth + spacingPerBar) + (barWidth / 2);
          const x = barCenter - (barWidth / 2); // Position bar so it's centered
          const barHeight = Math.max(8, ((item.value - minValue) / range) * (height - 40)); // Minimum 8px height for zero values, reserve 40px for labels
          const y = height - barHeight - 30; // Move bars up 30px to create space from labels
          
          
          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={`url(#barGradient-${color})`}
                stroke={colors.fill}
                strokeWidth="1"
                className="transition-all duration-300 hover:fill-opacity-100 cursor-pointer"
                style={{ 
                  filter: hoveredBar === index ? `drop-shadow(0 0 8px ${colors.glow})` : 'none'
                }}
                onMouseEnter={(e) => {
                  setHoveredBar(index);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const containerRect = e.currentTarget.closest('svg').getBoundingClientRect();
                  setTooltipPosition({
                    x: rect.left - containerRect.left + rect.width / 2,
                    y: rect.top - containerRect.top - 10
                  });
                }}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <title>{`${item.month}: ${typeof item.value === 'number' ? (item.value > 1000 ? `$${item.value.toLocaleString()}` : item.value.toLocaleString()) : item.value}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>

      {/* Custom Themed Tooltip */}
      {hoveredBar !== null && (
        <div
          className="absolute z-50 rounded-lg px-3 py-2 shadow-xl backdrop-blur-sm border"
          style={{
            left: `${tooltipPosition.x}px`,
            top: `${tooltipPosition.y}px`,
            transform: 'translateX(-50%) translateY(-100%)',
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            borderColor: color === 'blue' ? 'rgba(59, 130, 246, 0.6)' : 'rgba(167, 238, 67, 0.6)',
            boxShadow: `0 4px 20px ${color === 'blue' ? 'rgba(59, 130, 246, 0.4)' : 'rgba(167, 238, 67, 0.4)'}`
          }}
        >
          <div className="text-foreground text-sm font-medium">
            {isDailyView ? `Day ${sortedData[hoveredBar].month}` : sortedData[hoveredBar].month}
          </div>
          <div className={`text-sm font-semibold ${color === 'blue' ? 'text-info' : 'text-[#96ff01]'}`}>
            {typeof sortedData[hoveredBar].value === 'number' 
              ? formatCurrency ? formatCurrency(sortedData[hoveredBar].value) : `$${sortedData[hoveredBar].value.toLocaleString()}`
              : sortedData[hoveredBar].value
            }
          </div>
        </div>
      )}

      {/* X-axis labels */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-between text-xs text-muted-foreground px-2 z-10">
        {sortedData.map((item, index) => {
          // Show all months for yearly view, or every 4th day for daily view
          const shouldShow = isDailyView ? (sortedData.length <= 8 || index % 4 === 0 || index === sortedData.length - 1) : true;
          
          // Calculate label position - EXACT same calculation as bars
          const totalBarWidth = sortedData.length * barWidth;
          const totalSpacing = width - totalBarWidth;
          const spacingPerBar = totalSpacing / (sortedData.length + 1);
          const barCenter = spacingPerBar + index * (barWidth + spacingPerBar) + (barWidth / 2);
          const labelPosition = (barCenter / width) * 100;
          
          return (
            <div 
              key={index} 
              className={`text-center ${shouldShow ? 'block' : 'hidden'}`}
              style={{ 
                position: 'absolute',
                left: `${labelPosition}%`,
                transform: 'translateX(-50%)',
                minWidth: 'auto'
              }}
            >
              <span className="text-white text-xs font-medium">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { formatCurrency, selectedCurrency } = useCurrency();
  const [monthlyData, setMonthlyData] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dataUpdating, setDataUpdating] = useState(false);
  const [selectedYears, setSelectedYears] = useState([new Date().getFullYear()]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [exportLoading, setExportLoading] = useState(false);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [summaryStats, setSummaryStats] = useState({
    totalRevenue: 0,
    pendingAmount: 0,
    overdueAmount: 0,
    customerCount: 0
  });

  const fetchDailyData = useCallback(async () => {
    try {
      if (!selectedMonth || selectedYears.length !== 1) {
        setDailyData(null);
        return;
      }
      
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const url = `${API_BASE}/api/reports/daily-data?year=${selectedYears[0]}&month=${selectedMonth}`;
      console.log('Fetching daily data from:', url);
      
      const response = await fetch(url);
      console.log('Daily data response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Daily data received:', data);
        setDailyData(data);
      } else {
        console.error('Failed to fetch daily data:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('Daily data error details:', errorText);
      }
    } catch (error) {
      console.error('Error fetching daily data:', error);
    }
  }, [selectedYears, selectedMonth]);

  const fetchMonthlyData = useCallback(async () => {
    try {
      const yearsParam = selectedYears.join(',');
      const monthParam = selectedMonth ? `&month=${selectedMonth}` : '';
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const url = `${API_BASE}/api/reports/monthly-data?years=${yearsParam}${monthParam}`;
      console.log('Fetching monthly data from:', url);
      
      const response = await fetch(url);
      console.log('Monthly data response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Monthly data received:', data);
        setMonthlyData(data);
      } else {
        console.error('Failed to fetch monthly data:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('Monthly data error details:', errorText);
      }
    } catch (error) {
      console.error('Error fetching monthly data:', error);
    }
  }, [selectedYears, selectedMonth]);

  const fetchDashboardData = useCallback(async (isInitialLoad = false) => {
    if (isInitialLoad) {
      setLoading(true);
    } else {
      setDataUpdating(true);
    }
    
    try {
      // Build parameters for API calls
      const yearsParam = selectedYears.join(',');
      const monthParam = selectedMonth ? `&month=${selectedMonth}` : '';
      
      // Fetch dashboard summary statistics
      console.log('Fetching dashboard summary with params:', { yearsParam, monthParam });
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const summaryUrl = `${API_BASE}/api/reports/dashboard-summary?years=${yearsParam}${monthParam}`;
      console.log('Summary URL:', summaryUrl);
      
      const summaryResponse = await fetch(summaryUrl);
      console.log('Summary response status:', summaryResponse.status);
      
      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        console.log('Dashboard summary data received:', summaryData);
        
        if (summaryData && summaryData.summary) {
          setSummaryStats(summaryData.summary);
          console.log('Summary stats set:', summaryData.summary);
        } else {
          console.error('Invalid summary data structure:', summaryData);
        }
      } else {
        console.error('Failed to fetch dashboard summary:', summaryResponse.status, summaryResponse.statusText);
        const errorText = await summaryResponse.text();
        console.error('Error details:', errorText);
      }
      
      // Fetch monthly data for charts
      await fetchMonthlyData();
      
      // Fetch daily data if a specific month is selected
      await fetchDailyData();
      
      // Fetch recent invoices with filtering
      const invoiceParams = new URLSearchParams({
        limit: '10',
        sortBy: 'createdAt',
        sortOrder: 'DESC',
        ...(selectedYears.length === 1 && { createdYear: selectedYears[0] }),
        ...(selectedMonth && { createdMonth: selectedMonth })
      });
      
      const invoicesUrl = `${API_BASE}/api/invoices?${invoiceParams}`;
      console.log('Fetching recent invoices from:', invoicesUrl);
      
      const invoicesResponse = await fetch(invoicesUrl);
      if (invoicesResponse.ok) {
        const invoicesData = await invoicesResponse.json();
        setRecentInvoices(invoicesData.data.invoices || []);
      } else {
        console.error('Failed to fetch recent invoices:', invoicesResponse.statusText);
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      } else {
        setDataUpdating(false);
      }
    }
  }, [selectedYears, selectedMonth, fetchMonthlyData, fetchDailyData]);

  // Initial data load
  useEffect(() => {
    fetchDashboardData(true);
  }, []); // Only run on mount

  // Handle filter changes with instant updates
  useEffect(() => {
    if (!loading) { // Only run after initial load
      fetchDashboardData(false);
    }
  }, [selectedYears, selectedMonth, fetchDashboardData, loading]);



  const handleExport = async (type, filters = {}) => {
    setExportLoading(true);
    try {
      const queryParams = new URLSearchParams(filters);
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_BASE}/api/reports/export/${type}?${queryParams}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error(`Error exporting ${type}:`, error);
    } finally {
      setExportLoading(false);
    }
  };





  // Generate daily chart data from daily data
  const getDailyChartData = () => {
    if (!dailyData || !dailyData.dailyData) {
      return {
        dailyRevenue: [],
        dailyCustomers: []
      };
    }
    
    const revenueData = [];
    const customerData = [];
    
    // Convert daily data to chart format
    Object.values(dailyData.dailyData).forEach(dayData => {
      revenueData.push({
        month: dayData.day.toString(), // Use day number instead of formatted date
        value: parseFloat(dayData.revenue) || 0,
        day: dayData.day
      });
      customerData.push({
        month: dayData.day.toString(), // Use day number instead of formatted date
        value: parseInt(dayData.customerCount) || 0,
        day: dayData.day
      });
    });
    
    return {
      dailyRevenue: revenueData,
      dailyCustomers: customerData
    };
  };

  // Generate chart data from monthly data
  const getChartData = () => {
    if (!monthlyData) {
      // Fallback mock data to ensure charts render - create full year data
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mockRevenueData = monthNames.map((month, index) => ({
        month: month,
        value: index === 8 ? 6270 : 0, // Only September has data
        year: 2024,
        monthNumber: index + 1
      }));
      
      const mockCustomerData = monthNames.map((month, index) => ({
        month: month,
        value: index === 8 ? 2 : 0, // Only September has data
        year: 2024,
        monthNumber: index + 1
      }));
     
     return {
       monthlyRevenue: mockRevenueData,
       newCustomers: mockCustomerData
     };
    }
    
    console.log('Raw monthly data:', monthlyData); // Debug log
    
    const revenueData = [];
    const customerData = [];
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    selectedYears.forEach(year => {
      if (monthlyData.monthlyData && monthlyData.monthlyData[year]) {
        for (let month = 1; month <= 12; month++) {
          const monthData = monthlyData.monthlyData[year][month];
          // Add all months, even with zero values for better chart continuity
          revenueData.push({
            month: monthNames[month - 1], // Use consistent month names
            value: monthData ? parseFloat(monthData.revenue) || 0 : 0,
            year: year,
            monthNumber: month
          });
          customerData.push({
            month: monthNames[month - 1], // Use consistent month names
            value: monthData ? parseInt(monthData.customerCount) || 0 : 0,
            year: year,
            monthNumber: month
          });
        }
      }
    });
    
    // Sort data by year and month
    revenueData.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.monthNumber - b.monthNumber;
    });
    
    customerData.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.monthNumber - b.monthNumber;
    });
    
    // If no real data, use fallback
         if (revenueData.length === 0) {
       const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
       const mockRevenueData = monthNames.map((month, index) => ({
         month: month,
         value: index === 8 ? 6270 : 0, // Only September has data
         year: 2024,
         monthNumber: index + 1
       }));
       revenueData.push(...mockRevenueData);
     }
     
     if (customerData.length === 0) {
       const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
       const mockCustomerData = monthNames.map((month, index) => ({
         month: month,
         value: index === 8 ? 2 : 0, // Only September has data
         year: 2024,
         monthNumber: index + 1
       }));
       customerData.push(...mockCustomerData);
     }
    
    console.log('Processed chart data:', { revenueData, customerData }); // Debug log
    console.log('Revenue data details:', revenueData.map(item => `${item.month} (${item.monthNumber}): ${item.value}`)); // Debug log
    
    return {
      monthlyRevenue: revenueData,
      newCustomers: customerData
    };
  };

  const monthlyChartData = getChartData();
  const dailyChartData = getDailyChartData();
  
  // Use daily data if a specific month is selected, otherwise use monthly data
  const chartData = selectedMonth ? dailyChartData : monthlyChartData;


  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-background animate-fade-in">
          <div className="container mx-auto px-6 py-8">
            {/* Skeleton Page Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-muted rounded-xl animate-pulse"></div>
                  <div className="space-y-2">
                    <div className="w-48 h-8 bg-muted rounded animate-pulse"></div>
                    <div className="w-32 h-4 bg-muted rounded animate-pulse"></div>
                  </div>
                </div>
                <div className="w-24 h-10 bg-muted rounded animate-pulse"></div>
              </div>
            </div>

            {/* Skeleton Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {Array.from({ length: 4 }).map((_, index) => (
                <SkeletonDashboardCard key={index} />
              ))}
            </div>

            {/* Skeleton Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <SkeletonChart height={300} />
              <SkeletonChart height={300} />
            </div>

            {/* Skeleton Table */}
            <SkeletonTable rows={5} columns={4} />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <motion.div
          key="dashboard-content"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-6"
        >
            {/* Page Header */}
            <PageHeader
              title="Business Dashboard"
              subtitle="Track your business performance and insights"
            >
          {/* Filter Controls */}
          <div className="flex items-center space-x-6">
            {/* Currency Indicator */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Currency:</span>
              <span className="text-[#96ff01] font-medium">{selectedCurrency}</span>
            </div>
            
            {/* Year Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Years:</span>
              <div className="w-48">
                <Select
                  placeholder="Select year"
                  options={[
                    { value: 2025, label: '2025' },
                    { value: 2024, label: '2024' },
                    { value: 2023, label: '2023' },
                    { value: 2022, label: '2022' }
                  ]}
                  value={selectedYears[0]}
                  onChange={(value) => {
                    setSelectedYears([value]);
                  }}
                  multiple={false}
                  size="sm"
                  disabled={dataUpdating}
                />
              </div>
              {dataUpdating && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 text-[#96ff01] text-sm"
                >
                  <div className="w-3 h-3 border-2 border-[#96ff01] border-t-transparent rounded-full animate-spin" />
                  <span>Updating...</span>
                </motion.div>
              )}
            </div>

            {/* Month Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">Month:</span>
              <StandardDropdown
                options={[
                  { value: '', label: 'All Months' },
                  { value: '1', label: 'January' },
                  { value: '2', label: 'February' },
                  { value: '3', label: 'March' },
                  { value: '4', label: 'April' },
                  { value: '5', label: 'May' },
                  { value: '6', label: 'June' },
                  { value: '7', label: 'July' },
                  { value: '8', label: 'August' },
                  { value: '9', label: 'September' },
                  { value: '10', label: 'October' },
                  { value: '11', label: 'November' },
                  { value: '12', label: 'December' }
                ]}
                value={selectedMonth}
                onChange={setSelectedMonth}
                className="min-w-[120px]"
              />
            </div>

            {/* Clear Filters Button */}
            {(selectedYears[0] !== new Date().getFullYear() || selectedMonth) && (
              <button
                onClick={() => {
                  setSelectedYears([new Date().getFullYear()]);
                  setSelectedMonth('');
                }}
                className="btn btn-outline btn-sm"
              >
                Clear Filters
              </button>
            )}
          </div>
        </PageHeader>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <AnimatePresence mode="wait">
            <motion.div 
              key={`revenue-${selectedYears.join('-')}-${selectedMonth}`}
              className={`bg-card border border-border rounded-xl p-4 ${dataUpdating ? 'animate-pulse' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Revenue</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground"><CountdownValue value={summaryStats.totalRevenue} /></p>
              <p className="text-xs text-primary flex items-center mt-1">
                <TrendingUp size={12} className="mr-1" />
                Paid Invoices
              </p>
            </div>
          </motion.div>

          <motion.div 
            className={`bg-card border border-border rounded-xl p-4 ${dataUpdating ? 'animate-pulse' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Pending Amount</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground"><CountdownValue value={summaryStats.pendingAmount} /></p>
              <p className="text-xs text-warning flex items-center mt-1">
                <Clock size={12} className="mr-1" />
                Awaiting Payment
              </p>
            </div>
          </motion.div>

          <motion.div 
            className={`bg-card border border-border rounded-xl p-4 ${dataUpdating ? 'animate-pulse' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Overdue Amount</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground"><CountdownValue value={summaryStats.overdueAmount} /></p>
              <p className="text-xs text-destructive flex items-center mt-1">
                <AlertCircle size={12} className="mr-1" />
                Requires Action
              </p>
            </div>
          </motion.div>

          <motion.div 
            className={`bg-card border border-border rounded-xl p-4 ${dataUpdating ? 'animate-pulse' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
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
              <p className="text-2xl font-bold text-foreground"><CountdownValue value={summaryStats.customerCount} format="number" /></p>
              <p className="text-xs text-info flex items-center mt-1">
                <Users size={12} className="mr-1" />
                {selectedMonth ? 'This Month' : 'This Period'}
              </p>
            </div>
          </motion.div>
          </AnimatePresence>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          {/* Monthly Revenue Chart */}
          <motion.div 
            className={`bg-card border border-border rounded-xl p-4 ${dataUpdating ? 'animate-pulse' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {selectedMonth ? 'Daily Revenue' : 'Monthly Revenue'}
                </h3>
                <p className="text-2xl font-bold text-foreground">
                  {selectedMonth 
                    ? (chartData.dailyRevenue.length > 0 
                        ? formatCurrency(chartData.dailyRevenue.reduce((sum, item) => sum + item.value, 0))
                        : '$0')
                    : (chartData.monthlyRevenue.length > 0 
                        ? formatCurrency(chartData.monthlyRevenue.reduce((sum, item) => sum + item.value, 0))
                        : '$0')
                  }
                </p>
                <p className="text-sm text-[#96ff01] flex items-center">
                  <TrendingUp size={14} className="mr-1" />
                  {selectedMonth 
                    ? (chartData.dailyRevenue.length >= 2 
                        ? `+${Math.round(((chartData.dailyRevenue[chartData.dailyRevenue.length - 1].value / chartData.dailyRevenue[chartData.dailyRevenue.length - 2].value - 1) * 100) || 0)}%`
                        : '+0%')
                    : (chartData.monthlyRevenue.length >= 2 
                        ? `+${Math.round(((chartData.monthlyRevenue[chartData.monthlyRevenue.length - 1].value / chartData.monthlyRevenue[chartData.monthlyRevenue.length - 2].value - 1) * 100) || 0)}%`
                        : '+0%')
                  }
                </p>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={16} />
              </button>
            </div>
                         <div className="h-32 sm:h-36 lg:h-40 xl:h-44 relative w-full flex flex-col">
               <div className="flex-1 relative">
                 <AnimatePresence mode="wait">
                   <motion.div
                     key={`revenue-${selectedYears.join('-')}-${selectedMonth}`}
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     transition={{ duration: 0.3 }}
                     className="w-full h-full"
                   >
                                           <BarChart data={selectedMonth ? chartData.dailyRevenue : chartData.monthlyRevenue} isDailyView={!!selectedMonth} formatCurrency={formatCurrency} />
                   </motion.div>
                 </AnimatePresence>
               </div>
              {dataUpdating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-background flex items-center justify-center backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-2 text-[#96ff01]">
                    <div className="w-4 h-4 border-2 border-[#96ff01] border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm font-medium">Updating...</span>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* New Customers Chart */}
          <motion.div 
            className={`bg-card border border-border rounded-xl p-4 ${dataUpdating ? 'animate-pulse' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.6 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {selectedMonth ? 'Daily Customers' : 'New Customers'}
                </h3>
                <p className="text-2xl font-bold text-foreground">
                  {selectedMonth 
                    ? (chartData.dailyCustomers.length > 0 
                        ? chartData.dailyCustomers.reduce((sum, item) => sum + item.value, 0)
                        : '0')
                    : (chartData.newCustomers.length > 0 
                        ? chartData.newCustomers.reduce((sum, item) => sum + item.value, 0)
                        : '0')
                  }
                </p>
                <p className="text-sm text-info flex items-center">
                  <Users size={14} className="mr-1" />
                  {selectedMonth 
                    ? (chartData.dailyCustomers.length > 0 
                        ? `+${chartData.dailyCustomers[chartData.dailyCustomers.length - 1]?.value || 0} this period`
                        : '+0 this period')
                    : (chartData.newCustomers.length > 0 
                        ? `+${chartData.newCustomers[chartData.newCustomers.length - 1]?.value || 0} this period`
                        : '+0 this period')
                  }
                </p>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={16} />
              </button>
            </div>
            <div className="h-32 sm:h-36 lg:h-40 xl:h-44 relative w-full flex flex-col">
              <div className="flex-1 relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`customers-${selectedYears.join('-')}-${selectedMonth}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full"
                  >
                                         <BarChart data={selectedMonth ? chartData.dailyCustomers : chartData.newCustomers} color="blue" isDailyView={!!selectedMonth} formatCurrency={formatCurrency} />
                  </motion.div>
                </AnimatePresence>
              </div>
              {dataUpdating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-background flex items-center justify-center backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-2 text-info">
                    <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm font-medium">Updating...</span>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Invoice List Table */}
        <motion.div 
          className="card-modern overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.7 }}
        >
          <div className="p-4 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Recent Invoices</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Invoice ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                <AnimatePresence mode="wait">
                  {recentInvoices.length > 0 ? recentInvoices.map((invoice) => (
                    <motion.tr 
                      key={`${invoice.id}-${selectedYears.join('-')}-${selectedMonth}`}
                      className="hover:bg-gray-700 transition-colors cursor-pointer group"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => window.location.href = `/invoices/${invoice.id}`}
                    >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {invoice.customer?.name || 'Unknown Customer'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base font-semibold text-foreground">
                      {formatCurrency(invoice.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="group-hover:scale-105 transition-all duration-200">
                        <StatusBadge status={invoice.status} size="default" />
                      </div>
                    </td>
                  </motion.tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-muted-foreground">
                      <div className="flex flex-col items-center">
                        <FileText className="h-12 w-12 text-gray-600 mb-3" />
                        <p>No invoices found for the selected filters</p>
                        <p className="text-sm mt-1">Try adjusting your year or month selection</p>
                      </div>
                    </td>
                  </tr>
                )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Export Section */}
        <motion.div 
          className="mt-8 bg-card border border-border rounded-xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.8 }}
        >
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
            <Download className="h-5 w-5 mr-2" />
            Export Data
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => handleExport('invoices', {
                ...(selectedYears.length === 1 && { year: selectedYears[0] }),
                ...(selectedMonth && { month: selectedMonth })
              })}
              disabled={exportLoading}
              className="btn btn-outline flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:border-yellow-400 hover:text-warning transition-all duration-200 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <FileText className="h-4 w-4 text-warning" />
              <span>{exportLoading ? 'Exporting...' : 'Export Invoices'}</span>
            </button>
            
            <button
              onClick={() => handleExport('customers', {
                ...(selectedYears.length === 1 && { year: selectedYears[0] }),
                ...(selectedMonth && { month: selectedMonth })
              })}
              disabled={exportLoading}
              className="btn btn-outline flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-400 hover:text-info transition-all duration-200 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <Users className="h-4 w-4 text-info" />
              <span>{exportLoading ? 'Exporting...' : 'Export Customers'}</span>
            </button>
            
            <button
              onClick={() => handleExport('payments', {
                ...(selectedYears.length === 1 && { year: selectedYears[0] }),
                ...(selectedMonth && { month: selectedMonth })
              })}
              disabled={exportLoading}
              className="btn btn-outline flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:border-green-400 hover:text-green-400 transition-all duration-200 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <DollarSign className="h-4 w-4 text-green-400" />
              <span>{exportLoading ? 'Exporting...' : 'Export Payments'}</span>
            </button>
          </div>
          
          <div className="mt-4 text-sm text-muted-foreground">
            <p>Export your data in CSV format for analysis, accounting, or backup purposes.</p>
            <p className="mt-1">
              {selectedYears.length === 1 || selectedMonth 
                ? `Exports will be filtered by: ${selectedYears.length === 1 ? `${selectedYears[0]}` : 'selected years'}${selectedMonth ? ` - ${['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][parseInt(selectedMonth)]}` : ''}`
                : 'All exports include data up to the current date and time.'
              }
            </p>
          </div>
        </motion.div>
        </motion.div>
        </AnimatePresence>
    </Layout>
  );
};

export default Dashboard;
