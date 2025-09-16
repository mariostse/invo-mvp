import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  DollarSign,
  User,
  FileText,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  Mail,
  ChevronDown,
  ChevronUp,
  Star,
  MoreVertical,
  Download,
  RefreshCw,
  X,
  Grid3X3,
  List
} from 'lucide-react';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useCurrency } from '../contexts/CurrencyContext';
import { Modal } from '../common/components/ui/Modal';
import { SkeletonInvoiceCard, SkeletonTable } from '../components/Skeleton';
import { formatDate } from '../common/utils/dateUtils';
import StandardDropdown from '../components/common/StandardDropdown';

const Invoices = () => {
  const { formatCurrency, selectedCurrency } = useCurrency();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [actionLoading, setActionLoading] = useState({});
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [yearFilter, setYearFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [overdueFilter, setOverdueFilter] = useState(false);
  const [dueThisWeekFilter, setDueThisWeekFilter] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [summaryStats, setSummaryStats] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, invoice: null });
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [bulkDeleteModal, setBulkDeleteModal] = useState({ isOpen: false, invoices: [] });
  const [viewMode, setViewMode] = useState('grid');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);

  // Helper functions for dropdown display text
  const getStatusDisplayText = (status) => {
    const statusMap = {
      'all': 'All Status',
      'Draft': 'Draft',
      'Sent': 'Sent',
      'Paid': 'Paid',
      'Overdue': 'Overdue',
      'Cancelled': 'Cancelled'
    };
    return statusMap[status] || 'All Status';
  };

  const getSortDisplayText = (sortBy, sortOrder) => {
    const sortMap = {
      'createdAt-DESC': 'Newest First',
      'createdAt-ASC': 'Oldest First',
      'dueDate-ASC': 'Due Date (Earliest)',
      'dueDate-DESC': 'Due Date (Latest)',
      'total-DESC': 'Amount (High to Low)',
      'total-ASC': 'Amount (Low to High)',
      'status-ASC': 'Status (A-Z)',
      'invoiceNumber-ASC': 'Invoice # (A-Z)'
    };
    return sortMap[`${sortBy}-${sortOrder}`] || 'Newest First';
  };

  const getYearDisplayText = (year) => {
    return year === 'all' || !year ? 'All Years' : year;
  };

  const getMonthDisplayText = (month) => {
    const monthMap = {
      'all': 'All Months',
      '01': 'January', '02': 'February', '03': 'March', '04': 'April',
      '05': 'May', '06': 'June', '07': 'July', '08': 'August',
      '09': 'September', '10': 'October', '11': 'November', '12': 'December'
    };
    return monthMap[month] || 'All Months';
  };

  // Debounced search input and initial loading guard
  const [searchInput, setSearchInput] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });

  // Export function
  const handleExport = async (type) => {
    try {
      const response = await fetch(`/api/reports/export/${type}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data. Please try again.');
    }
  };

  // Read URL parameters on component mount
  useEffect(() => {
    const customer = searchParams.get('customer');
    const customerNameParam = searchParams.get('customerName');
    if (customer) {
      setCustomerFilter(customer);
      setCustomerName(customerNameParam || '');
    }
  }, [searchParams]);

  // Debug: Log when invoices state changes
  useEffect(() => {
    console.log('Invoices state updated:', invoices.length, 'invoices');
    if (invoices.length > 0) {
      console.log('First invoice:', invoices[0]);
    }
  }, [invoices]);

  // Debounce user typing to avoid refocus/flicker while fetching
  useEffect(() => {
    const handle = setTimeout(() => {
      if (search !== searchInput) {
        console.log('Updating search from', search, 'to', searchInput);
        setSearch(searchInput);
        setCurrentPage(1);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [searchInput]);

  // Refresh data when component mounts
  useEffect(() => {
    fetchInvoices();
  }, []); // Empty dependency array means this runs only on mount

  // Refresh data when page becomes visible (user returns to tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // Page became visible, refresh data
        fetchInvoices();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [search, customerFilter, statusFilter, currentPage, sortBy, sortOrder, yearFilter, monthFilter, minAmount, maxAmount]);

  // Clear selections when invoices change (e.g., after operations or filtering)
  useEffect(() => {
    setSelectedInvoices([]);
  }, [search, customerFilter, statusFilter, yearFilter, monthFilter, minAmount, maxAmount]);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (activeDropdown && !event.target.closest('.dropdown-container')) {
        setActiveDropdown(null);
      }
      // Close filter dropdowns
      if (!event.target.closest('[data-dropdown]')) {
        setShowStatusDropdown(false);
        setShowSortDropdown(false);
        setShowYearDropdown(false);
        setShowMonthDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeDropdown]);

  const fetchInvoices = async () => {
    console.log('fetchInvoices called, current loading state:', loading);
    try {
      setLoading(true);
      console.log('Loading set to true');
      
      const params = new URLSearchParams({
        page: currentPage,
        limit: 15,
        search,
        sortBy,
        sortOrder,
        _t: Date.now(), // Cache busting parameter
        ...(customerFilter && { customerId: customerFilter }),
        ...(statusFilter && { status: statusFilter }),
        ...(yearFilter && { year: yearFilter }),
        ...(monthFilter && { month: monthFilter }),
        ...(minAmount && { minAmount }),
        ...(maxAmount && { maxAmount })
      });

      console.log('Search parameters:', { search, searchInput, params: params.toString() });

      // Use the centralized API utility for better error handling
      // Note: Using non-auth API since server has auth disabled for invoices
      const { api } = await import('../common/utils/api');
      const data = await api.get(`/invoices?${params}`);
      
      console.log('Invoice response data:', data);
      console.log('Response data structure:', JSON.stringify(data, null, 2));
      console.log('Setting invoices to:', data.data?.invoices || []);
      setInvoices(data.data?.invoices || []);
      setTotalPages(data.data?.pagination?.totalPages || 1);
      setTotalItems(data.data?.pagination?.totalItems || 0);
      setSummaryStats(data.data?.summary || null);
      setError(null); // Clear any previous errors
      console.log('Data loaded successfully');
    } catch (error) {
      console.error('Error fetching invoices:', error);
      if (error.message.includes('No authentication token found')) {
        setError('Please log in to view invoices');
      } else {
        setError('Failed to load invoices: ' + error.message);
      }
    } finally {
      setLoading(false);
      setInitialLoading(false);
      console.log('Loading set to false');
    }
  };

  const updateInvoiceStatus = async (id, newStatus) => {
    try {
      setActionLoading(prev => ({ ...prev, [id]: true }));
      
      // Use the centralized API utility for better error handling
      // Note: Using non-auth API since server has auth disabled for invoices
      const { api } = await import('../common/utils/api');
      await api.patch(`/invoices/${id}`, { status: newStatus });

      // Update local state
      setInvoices(prev => prev.map(invoice => 
        invoice.id === id 
          ? { ...invoice, status: newStatus }
          : invoice
      ));
    } catch (error) {
      console.error('Error updating invoice status:', error);
      alert(`Failed to update invoice status: ${error.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  const canMarkAsPaid = (invoice) => {
    return invoice.status === 'Sent' || invoice.status === 'Overdue';
  };

  const canBeDeleted = (invoice) => {
    return invoice.status === 'Draft';
  };

  const openDeleteModal = (invoice) => {
    setDeleteModal({ isOpen: true, invoice });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, invoice: null });
  };

  const confirmDeleteInvoice = async () => {
    if (!deleteModal.invoice) return;

    const { id, invoiceNumber } = deleteModal.invoice;

    try {
      setActionLoading(prev => ({ ...prev, [`delete-${id}`]: true }));
      
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      const response = await fetch(`${base}/invoices/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Remove the deleted invoice from local state
        setInvoices(prev => prev.filter(invoice => invoice.id !== id));
        setTotalItems(prev => prev - 1);
        
        // Close modal and show success message
        closeDeleteModal();
        
        // Use a more subtle success notification
        const successMessage = document.createElement('div');
        successMessage.className = 'fixed top-4 right-4 bg-green-600 text-foreground px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in';
        successMessage.textContent = `Invoice ${invoiceNumber} deleted successfully`;
        document.body.appendChild(successMessage);
        
        setTimeout(() => {
          successMessage.remove();
        }, 3000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete invoice');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert(`Failed to delete invoice: ${error.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [`delete-${id}`]: false }));
    }
  };

  // Bulk selection functions
  const toggleSelectInvoice = (invoiceId) => {
    setSelectedInvoices(prev => {
      if (prev.includes(invoiceId)) {
        return prev.filter(id => id !== invoiceId);
      } else {
        return [...prev, invoiceId];
      }
    });
  };

  const toggleSelectAll = () => {
    const draftInvoiceIds = invoices.filter(invoice => canBeDeleted(invoice)).map(invoice => invoice.id);
    if (selectedInvoices.length === draftInvoiceIds.length && draftInvoiceIds.every(id => selectedInvoices.includes(id))) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(draftInvoiceIds);
    }
  };

  const getSelectedDraftInvoices = () => {
    return invoices.filter(invoice => 
      selectedInvoices.includes(invoice.id) && canBeDeleted(invoice)
    );
  };

  const openBulkDeleteModal = () => {
    const selectedDraftInvoices = getSelectedDraftInvoices();
    setBulkDeleteModal({ isOpen: true, invoices: selectedDraftInvoices });
  };

  const closeBulkDeleteModal = () => {
    setBulkDeleteModal({ isOpen: false, invoices: [] });
  };

  const confirmBulkDeleteInvoices = async () => {
    const invoicesToDelete = bulkDeleteModal.invoices;
    if (invoicesToDelete.length === 0) return;

    try {
      setActionLoading(prev => ({ ...prev, 'bulk-delete': true }));
      
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      
      // Delete invoices one by one (could be optimized with a bulk endpoint)
      const deletePromises = invoicesToDelete.map(invoice => 
        fetch(`${base}/invoices/${invoice.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        })
      );

      const responses = await Promise.all(deletePromises);
      const failedDeletes = responses.filter(response => !response.ok);

      if (failedDeletes.length === 0) {
        // Remove deleted invoices from local state
        const deletedIds = invoicesToDelete.map(invoice => invoice.id);
        setInvoices(prev => prev.filter(invoice => !deletedIds.includes(invoice.id)));
        setTotalItems(prev => prev - deletedIds.length);
        setSelectedInvoices([]);
        
        // Close modal and show success message
        closeBulkDeleteModal();
        
        const successMessage = document.createElement('div');
        successMessage.className = 'fixed top-4 right-4 bg-green-600 text-foreground px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in';
        successMessage.textContent = `${invoicesToDelete.length} invoice${invoicesToDelete.length > 1 ? 's' : ''} deleted successfully`;
        document.body.appendChild(successMessage);
        
        setTimeout(() => {
          successMessage.remove();
        }, 3000);
      } else {
        throw new Error(`Failed to delete ${failedDeletes.length} invoice${failedDeletes.length > 1 ? 's' : ''}`);
      }
    } catch (error) {
      console.error('Error deleting invoices:', error);
      alert(`Failed to delete invoices: ${error.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, 'bulk-delete': false }));
    }
  };

  const clearAllFilters = () => {
    setSearch('');
    setStatusFilter('');
    setYearFilter('');
    setMonthFilter('');
    setMinAmount('');
    setMaxAmount('');
    setSortBy('createdAt');
    setSortOrder('DESC');
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('DESC');
    }
    setCurrentPage(1);
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === 'ASC' ? '↑' : '↓';
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (search) count++;
    if (statusFilter) count++;
    if (yearFilter) count++;
    if (monthFilter) count++;
    if (minAmount) count++;
    if (maxAmount) count++;
    return count;
  };

  // Clear all filters
  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setYearFilter('');
    setMonthFilter('');
    setMinAmount('');
    setMaxAmount('');
    fetchInvoices();
  };

  if (initialLoading && loading && invoices.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen bg-background text-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading invoices...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header Section */}
        <PageHeader
          title={customerFilter ? `Invoices - ${customerName}` : "Invoice List"}
          subtitle={customerFilter ? `Showing invoices for ${customerName}` : "Manage and track your invoices"}
        >
          <div className="flex items-center space-x-4">
            {customerFilter && (
              <button
                onClick={() => {
                  setCustomerFilter('');
                  setCustomerName('');
                  setSearchParams({});
                }}
                className="btn btn-secondary flex items-center space-x-2"
              >
                <User className="h-4 w-4" />
                <span>Show All Customers</span>
              </button>
            )}
            <div className="text-sm text-muted-foreground">
              Currency: <span className="text-[#96ff01] font-medium">{selectedCurrency}</span>
            </div>
            <button
              onClick={() => handleExport('invoices')}
              className="btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <Download className="h-4 w-4" />
              <span>Export Invoices</span>
            </button>
            <Link
              to="/invoices/test"
              className="btn btn-outline btn-sm flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 border-yellow-600 hover:border-yellow-700 text-white"
            >
              <span>🧪</span>
              <span>Test Editors</span>
            </Link>
            <button
              onClick={() => {
                console.log('Refresh button clicked, loading state:', loading);
                fetchInvoices();
              }}
              className="btn btn-outline btn-sm flex items-center space-x-2"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              to="/invoices/new"
              className="btn btn-primary btn-sm flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Create Invoice</span>
            </Link>
          </div>
        </PageHeader>

          {/* Search and Filters */}
          <motion.div 
            className="bg-card rounded-lg border border-border p-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              {/* Search */}
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search invoices, customers, or invoice numbers..."
                    value={searchInput}
                    onChange={(e) => {
                      console.log('Search input changed to:', e.target.value);
                      setSearchInput(e.target.value);
                    }}
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-full text-sm text-foreground focus:outline-none focus:border-primary"
                    style={{ backgroundColor: '#4A5568' }}
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex items-center space-x-4">
                {/* Status Filter Dropdown */}
                <div className="relative" data-dropdown>
                  <button
                    onClick={() => {
                      setShowStatusDropdown(!showStatusDropdown);
                      setShowSortDropdown(false); // Close other dropdown
                    }}
                    className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary flex items-center space-x-1"
                    style={{ outline: 'none', boxShadow: 'none' }}
                  >
                    <span className="text-sm">{getStatusDisplayText(statusFilter)}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  
                  <AnimatePresence>
                    {showStatusDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[120px]"
                      >
                        {[
                          { value: 'all', label: 'All Status' },
                          { value: 'Draft', label: 'Draft' },
                          { value: 'Sent', label: 'Sent' },
                          { value: 'Paid', label: 'Paid' },
                          { value: 'Overdue', label: 'Overdue' },
                          { value: 'Cancelled', label: 'Cancelled' }
                        ].map((option) => (
                          <button
                            key={option.value}
                            onClick={() => {
                              setStatusFilter(option.value);
                              setShowStatusDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-sm text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                              statusFilter === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                            }`}
                            style={{ backgroundColor: statusFilter === option.value ? undefined : '#4A5568' }}
                          >
                            {option.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sort Dropdown */}
                <div className="relative" data-dropdown>
                  <button
                    onClick={() => {
                      setShowSortDropdown(!showSortDropdown);
                      setShowStatusDropdown(false); // Close other dropdown
                    }}
                    className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary flex items-center space-x-1"
                    style={{ outline: 'none', boxShadow: 'none' }}
                  >
                    <span className="text-sm">{getSortDisplayText(sortBy, sortOrder)}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  
                  <AnimatePresence>
                    {showSortDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[160px]"
                      >
                        {[
                          { value: 'createdAt-DESC', label: 'Newest First' },
                          { value: 'createdAt-ASC', label: 'Oldest First' },
                          { value: 'dueDate-ASC', label: 'Due Date (Earliest)' },
                          { value: 'dueDate-DESC', label: 'Due Date (Latest)' },
                          { value: 'total-DESC', label: 'Amount (High to Low)' },
                          { value: 'total-ASC', label: 'Amount (Low to High)' },
                          { value: 'status-ASC', label: 'Status (A-Z)' },
                          { value: 'invoiceNumber-ASC', label: 'Invoice # (A-Z)' }
                        ].map((option) => (
                          <button
                            key={option.value}
                            onClick={() => {
                              const [field, order] = option.value.split('-');
                              setSortBy(field);
                              setSortOrder(order);
                              setShowSortDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-sm text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                              `${sortBy}-${sortOrder}` === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                            }`}
                            style={{ backgroundColor: `${sortBy}-${sortOrder}` === option.value ? undefined : '#4A5568' }}
                          >
                            {option.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* View Mode Toggle */}
                <div className="flex border border-border rounded-lg">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-3 py-2 rounded-l-lg transition-colors ${
                      viewMode === 'grid' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-transparent text-foreground hover:bg-muted'
                    }`}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-2 rounded-r-lg transition-colors ${
                      viewMode === 'list' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-transparent text-foreground hover:bg-muted'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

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
                    <span className="bg-[#96ff01] text-gray-900 rounded-full px-1.5 py-0.5 text-xs font-medium">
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

            {/* Invoice Summary Stats */}
            <div className="flex items-center space-x-6 text-sm">
              <span className="text-muted-foreground">{totalItems} invoice{totalItems !== 1 ? 's' : ''}</span>
              {summaryStats && summaryStats.length > 0 && (
                <div className="flex items-center space-x-6">
                  {summaryStats.map((stat, index) => (
                    <span key={index} className="flex items-center space-x-2">
                      <span className="text-muted-foreground capitalize">{stat.status}:</span>
                      <span className="font-medium text-foreground">{stat.totalCount}</span>
                      <span className="text-[#96ff01] font-medium">
                        ({formatCurrency(parseFloat(stat.totalAmount || 0))})
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

            {/* Expandable Filters */}
            <AnimatePresence>
              {showAdvancedFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Status Filter */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Status
                        </label>
                        <div className="relative" data-dropdown>
                          <button
                            onClick={() => {
                              setShowStatusDropdown(!showStatusDropdown);
                              setShowYearDropdown(false);
                              setShowMonthDropdown(false);
                            }}
                            className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary flex items-center space-x-1 w-full justify-between"
                            style={{ outline: 'none', boxShadow: 'none' }}
                          >
                            <span className="text-sm">{getStatusDisplayText(statusFilter)}</span>
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          
                          <AnimatePresence>
                            {showStatusDropdown && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[120px] w-full"
                              >
                                {[
                                  { value: 'all', label: 'All Status' },
                                  { value: 'Draft', label: 'Draft' },
                                  { value: 'Sent', label: 'Sent' },
                                  { value: 'Paid', label: 'Paid' },
                                  { value: 'Overdue', label: 'Overdue' },
                                  { value: 'Cancelled', label: 'Cancelled' }
                                ].map((option) => (
                                  <button
                                    key={option.value}
                                    onClick={() => {
                                      setStatusFilter(option.value);
                                      setShowStatusDropdown(false);
                                    }}
                                    className={`w-full px-3 py-2 text-sm text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                      statusFilter === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                                    }`}
                                    style={{ backgroundColor: statusFilter === option.value ? undefined : '#4A5568' }}
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Year Filter */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Year
                        </label>
                        <div className="relative" data-dropdown>
                          <button
                            onClick={() => {
                              setShowYearDropdown(!showYearDropdown);
                              setShowStatusDropdown(false);
                              setShowMonthDropdown(false);
                            }}
                            className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary flex items-center space-x-1 w-full justify-between"
                            style={{ outline: 'none', boxShadow: 'none' }}
                          >
                            <span className="text-sm">{getYearDisplayText(yearFilter)}</span>
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          
                          <AnimatePresence>
                            {showYearDropdown && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[100px] w-full"
                              >
                                {[
                                  { value: 'all', label: 'All Years' },
                                  { value: '2025', label: '2025' },
                                  { value: '2024', label: '2024' },
                                  { value: '2023', label: '2023' },
                                  { value: '2022', label: '2022' }
                                ].map((option) => (
                                  <button
                                    key={option.value}
                                    onClick={() => {
                                      setYearFilter(option.value);
                                      setShowYearDropdown(false);
                                    }}
                                    className={`w-full px-3 py-2 text-sm text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                      yearFilter === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                                    }`}
                                    style={{ backgroundColor: yearFilter === option.value ? undefined : '#4A5568' }}
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Month Filter */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Month
                        </label>
                        <div className="relative" data-dropdown>
                          <button
                            onClick={() => {
                              setShowMonthDropdown(!showMonthDropdown);
                              setShowStatusDropdown(false);
                              setShowYearDropdown(false);
                            }}
                            className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary flex items-center space-x-1 w-full justify-between"
                            style={{ outline: 'none', boxShadow: 'none' }}
                          >
                            <span className="text-sm">{getMonthDisplayText(monthFilter)}</span>
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          
                          <AnimatePresence>
                            {showMonthDropdown && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[120px] w-full"
                              >
                                {[
                                  { value: 'all', label: 'All Months' },
                                  { value: '01', label: 'January' },
                                  { value: '02', label: 'February' },
                                  { value: '03', label: 'March' },
                                  { value: '04', label: 'April' },
                                  { value: '05', label: 'May' },
                                  { value: '06', label: 'June' },
                                  { value: '07', label: 'July' },
                                  { value: '08', label: 'August' },
                                  { value: '09', label: 'September' },
                                  { value: '10', label: 'October' },
                                  { value: '11', label: 'November' },
                                  { value: '12', label: 'December' }
                                ].map((option) => (
                                  <button
                                    key={option.value}
                                    onClick={() => {
                                      setMonthFilter(option.value);
                                      setShowMonthDropdown(false);
                                    }}
                                    className={`w-full px-3 py-2 text-sm text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                      monthFilter === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                                    }`}
                                    style={{ backgroundColor: monthFilter === option.value ? undefined : '#4A5568' }}
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Min Amount */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Min Amount
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <input
                            type="number"
                            placeholder="0"
                            value={minAmount}
                            onChange={(e) => setMinAmount(e.target.value)}
                            className="w-full pl-12 pr-3 py-2 bg-secondary border border-border rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                      </div>

                      {/* Max Amount */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Max Amount
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <input
                            type="number"
                            placeholder="No limit"
                            value={maxAmount}
                            onChange={(e) => setMaxAmount(e.target.value)}
                            className="w-full pl-12 pr-3 py-2 bg-secondary border border-border rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

        </div>

        {/* Bulk Actions Toolbar */}
        {selectedInvoices.length > 0 && (
          <div className="bg-card border border-border rounded-lg p-4 mb-6 animate-fade-in transform transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">
                  {selectedInvoices.length} invoice{selectedInvoices.length > 1 ? 's' : ''} selected
                </span>
                <div className="h-4 w-px bg-border"></div>
                <span className="text-sm text-muted-foreground">
                  {getSelectedDraftInvoices().length} can be deleted
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setSelectedInvoices([])}
                  className="btn btn-sm btn-outline hover:bg-bg-hover transition-all duration-200"
                >
                  Clear Selection
                </button>
                
                {getSelectedDraftInvoices().length > 0 && (
                  <button
                    onClick={openBulkDeleteModal}
                    disabled={actionLoading['bulk-delete']}
                    className="btn btn-sm bg-red-600 hover:bg-red-700 text-foreground border-red-600 hover:border-red-700 transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
                  >
                    {actionLoading['bulk-delete'] ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4" />
                        <span>Delete Selected ({getSelectedDraftInvoices().length})</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/20 border border-red-700 text-red-300 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Invoices List */}
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {invoices.map((invoice, index) => (
                  <motion.div
                    key={invoice.id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    layout
                    className="bg-card border border-border rounded-xl transition-all duration-200 group cursor-pointer hover:border-primary hover:translate-y-[-2px]"
                    onClick={() => navigate(`/invoices/${invoice.id}`)}
                  >
                    {/* Invoice Card Content */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center text-primary font-semibold border border-primary/20">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground text-lg leading-tight">
                              #{invoice.invoiceNumber}
                            </h3>
                            <p className="text-sm text-muted-foreground">{invoice.customer?.name || 'N/A'}</p>
                          </div>
                        </div>
                        <StatusBadge status={invoice.status} />
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Amount</span>
                          <span className="font-semibold text-foreground">{formatCurrency(invoice.total)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Due Date</span>
                          <span className="text-foreground">{formatDate(invoice.dueDate)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Created</span>
                          <span className="text-foreground">{formatDate(invoice.createdAt)}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/invoices/${invoice.id}`);
                            }}
                            className="text-primary hover:text-primary/80 p-1 rounded hover:bg-primary/10 transition-colors"
                            title="View invoice"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {canMarkAsPaid(invoice) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateInvoiceStatus(invoice.id, 'Paid');
                              }}
                              disabled={actionLoading[invoice.id]}
                              className="text-green-400 hover:text-green-300 p-1 rounded hover:bg-green-500 disabled:opacity-50 transition-colors"
                              title="Mark as paid"
                            >
                              {actionLoading[invoice.id] ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-400"></div>
                              ) : (
                                <CheckCircle className="h-4 w-4" />
                              )}
                            </button>
                          )}
                          {canBeDeleted(invoice) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openDeleteModal(invoice);
                              }}
                              disabled={actionLoading[`delete-${invoice.id}`]}
                              className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500 disabled:opacity-50 transition-colors"
                              title="Delete invoice"
                            >
                              {actionLoading[`delete-${invoice.id}`] ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Table Header */}
              <div className="hidden md:flex items-center px-6 py-3 bg-card border border-border rounded-lg text-sm font-medium text-muted-foreground">
                <div className="w-8"></div> {/* Checkbox column */}
                <div className="w-10"></div> {/* Icon column */}
                <div className="w-1/6 text-sm font-semibold text-muted-foreground pl-2">Invoice</div>
                <div className="w-2/5 text-sm font-semibold text-muted-foreground">Customer</div>
                <div className="w-1/6 text-sm font-semibold text-muted-foreground text-center">Date</div>
                <div className="w-1/6 text-sm font-semibold text-muted-foreground text-center">Amount</div>
                <div className="w-1/6 text-sm font-semibold text-muted-foreground text-center">Status</div>
                <div className="w-20 text-right text-sm font-semibold text-muted-foreground">Actions</div>
              </div>

              <AnimatePresence mode="popLayout">
                {invoices.map((invoice, index) => (
                  <motion.div
                    key={invoice.id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    layout
                    className={`bg-card border border-border rounded-xl transition-all duration-200 group ${
                      activeDropdown ? 'cursor-default' : 'cursor-pointer hover:border-primary hover:translate-y-[-2px]'
                    }`}
                    onClick={() => {
                      if (!activeDropdown) {
                        navigate(`/invoices/${invoice.id}`);
                      }
                    }}
                  >
                    {/* Existing table row content */}
                    <div className="flex items-center px-6 py-4">
                      {/* Checkbox */}
                      <div className="w-8 flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedInvoices.includes(invoice.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            toggleSelectInvoice(invoice.id);
                          }}
                          className="rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                        />
                      </div>

                      {/* Icon */}
                      <div className="w-10 flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center text-primary font-semibold text-sm border border-primary/20">
                          <FileText className="h-4 w-4" />
                        </div>
                      </div>

                      {/* Invoice Number */}
                      <div className="w-1/6 pl-2">
                        <div className="font-medium text-foreground">#{invoice.invoiceNumber}</div>
                        <div className="text-sm text-muted-foreground">{formatDate(invoice.createdAt)}</div>
                      </div>

                      {/* Customer */}
                      <div className="w-2/5">
                        <div className="font-medium text-foreground">{invoice.customer?.name || 'N/A'}</div>
                        <div className="text-sm text-muted-foreground">{invoice.customer?.email || ''}</div>
                      </div>

                      {/* Due Date */}
                      <div className="w-1/6 text-center">
                        <div className="text-sm text-foreground">{formatDate(invoice.dueDate)}</div>
                      </div>

                      {/* Amount */}
                      <div className="w-1/6 text-center">
                        <div className="font-medium text-foreground">{formatCurrency(invoice.total)}</div>
                      </div>

                      {/* Status */}
                      <div className="w-1/6 text-center">
                        <StatusBadge status={invoice.status} />
                      </div>

                      {/* Actions */}
                      <div className="w-20 flex items-center justify-end space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/invoices/${invoice.id}`);
                          }}
                          className="text-primary hover:text-primary/80 p-1 rounded hover:bg-primary/10 transition-colors"
                          title="View invoice"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {canMarkAsPaid(invoice) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateInvoiceStatus(invoice.id, 'Paid');
                            }}
                            disabled={actionLoading[invoice.id]}
                            className="text-green-400 hover:text-green-300 p-1 rounded hover:bg-green-500 disabled:opacity-50 transition-colors"
                            title="Mark as paid"
                          >
                            {actionLoading[invoice.id] ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-400"></div>
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </button>
                        )}
                        
                        {canBeDeleted(invoice) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteModal(invoice);
                            }}
                            disabled={actionLoading[`delete-${invoice.id}`]}
                            className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500 disabled:opacity-50 transition-colors"
                            title="Delete invoice"
                          >
                            {actionLoading[`delete-${invoice.id}`] ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        )}
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdown(activeDropdown === invoice.id ? null : invoice.id);
                            setDropdownPosition({
                              top: e.currentTarget.offsetTop + e.currentTarget.offsetHeight,
                              right: e.currentTarget.offsetLeft + e.currentTarget.offsetWidth
                            });
                          }}
                          className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted transition-colors"
                          title="More options"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Dropdown Menu */}
                    {activeDropdown === invoice.id && (
                      <div className="px-6 pb-4">
                        <div className="bg-muted/50 rounded-lg p-3">
                          <div className="flex items-center space-x-3">
                            <Link
                              to={`/invoices/${invoice.id}/edit`}
                              className="btn btn-sm btn-outline flex items-center space-x-2"
                            >
                              <Edit className="h-4 w-4" />
                              <span>Edit</span>
                            </Link>
                            
                            <button
                              onClick={() => {
                                // Handle duplicate functionality
                                console.log('Duplicate invoice:', invoice.id);
                              }}
                              className="btn btn-sm btn-outline flex items-center space-x-2"
                            >
                              <FileText className="h-4 w-4" />
                              <span>Duplicate</span>
                            </button>
                            
                            <button
                              onClick={() => {
                                // Handle download functionality
                                console.log('Download invoice:', invoice.id);
                              }}
                              className="btn btn-sm btn-outline flex items-center space-x-2"
                            >
                              <Download className="h-4 w-4" />
                              <span>Download</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Empty State */}
          {invoices.length === 0 && !loading && (
            <div className="col-span-full">
              <div className="bg-card border border-border rounded-xl p-12 text-center">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">No invoices found</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {getActiveFiltersCount() > 0 
                    ? 'Try adjusting your filters or search terms'
                    : 'Create your first invoice to get started'
                  }
                </p>
                {getActiveFiltersCount() > 0 ? (
                  <button
                    onClick={clearAllFilters}
                    className="btn btn-outline"
                  >
                    Clear All Filters
                  </button>
                ) : (
                  <Link
                    to="/invoices/new"
                    className="btn btn-primary"
                  >
                    Create Invoice
                  </Link>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div 
            className="flex items-center justify-between mt-8 pt-6 border-t border-border"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
              <div className="text-sm text-muted-foreground">
                Showing page {currentPage} of {totalPages} ({totalItems} total)
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="btn btn-sm btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 text-sm rounded transition-colors duration-200 ${
                          currentPage === pageNum
                            ? 'bg-[#96ff01] text-foreground'
                            : 'bg-muted text-muted-foreground hover:bg-bg-hover'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="btn btn-sm btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </motion.div>
          )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        title="Delete Invoice"
        size="sm"
        className="bg-card border border-border"
        footer={
          <div className="flex space-x-3">
            <button
              onClick={closeDeleteModal}
              className="btn btn-outline hover:bg-bg-hover transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={confirmDeleteInvoice}
              disabled={deleteModal.invoice && actionLoading[`delete-${deleteModal.invoice.id}`]}
              className="btn bg-red-600 hover:bg-red-700 text-foreground border-red-600 hover:border-red-700 transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              {deleteModal.invoice && actionLoading[`delete-${deleteModal.invoice.id}`] ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </>
              )}
            </button>
          </div>
        }
      >
        <div className="text-muted-foreground">
          {deleteModal.invoice && (
            <>
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex-shrink-0 h-12 w-12 rounded-full flex items-center justify-center">
                  <Trash2 className="h-6 w-6 text-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">
                    Delete Invoice #{deleteModal.invoice.invoiceNumber}?
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Customer: {deleteModal.invoice.customer?.name || 'N/A'}
                  </p>
                </div>
              </div>
              
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-yellow-200 font-medium text-sm">
                      This action cannot be undone
                    </p>
                    <p className="text-yellow-300 text-sm mt-1">
                      The invoice and all associated line items will be permanently deleted.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-muted-foreground">
                Are you sure you want to delete this draft invoice? This action cannot be undone.
              </p>
            </>
          )}
        </div>
      </Modal>

      {/* Bulk Delete Modal */}
      <Modal
        isOpen={bulkDeleteModal.isOpen}
        onClose={closeBulkDeleteModal}
        title="Delete Multiple Invoices"
        size="md"
        className="bg-card border border-border"
        footer={
          <div className="flex space-x-3">
            <button
              onClick={closeBulkDeleteModal}
              className="btn btn-outline hover:bg-bg-hover transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={confirmBulkDeleteInvoices}
              disabled={actionLoading['bulk-delete']}
              className="btn bg-red-600 hover:bg-red-700 text-foreground border-red-600 hover:border-red-700 transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              {actionLoading['bulk-delete'] ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Delete {bulkDeleteModal.invoices.length} Invoice{bulkDeleteModal.invoices.length > 1 ? 's' : ''}</span>
                </>
              )}
            </button>
          </div>
        }
      >
        <div className="text-muted-foreground">
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex-shrink-0 h-12 w-12 rounded-full flex items-center justify-center">
                  <Trash2 className="h-6 w-6 text-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">
                Delete {bulkDeleteModal.invoices.length} Invoice{bulkDeleteModal.invoices.length > 1 ? 's' : ''}?
                  </h3>
                  <p className="text-muted-foreground text-sm">
                This will permanently delete the selected draft invoices
                  </p>
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-yellow-200 font-medium text-sm">
                      This action cannot be undone
                    </p>
                    <p className="text-yellow-300 text-sm mt-1">
                  All selected invoices and their associated line items will be permanently deleted.
                    </p>
                  </div>
                </div>
              </div>

          <div className="max-h-40 overflow-y-auto">
            <h4 className="font-medium text-foreground mb-2">Invoices to be deleted:</h4>
                <div className="space-y-2">
              {bulkDeleteModal.invoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-2 bg-secondary rounded">
                  <div>
                    <span className="text-sm font-medium text-foreground">#{invoice.invoiceNumber}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                        {invoice.customer?.name || 'N/A'}
                    </span>
                  </div>
                  <span className="text-sm text-[#96ff01]">
                    {formatCurrency(invoice.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
        </div>
      </Modal>

      {/* Portal dropdown - renders outside the normal DOM tree */}
      {activeDropdown && createPortal(
        <>
          {/* Semi-transparent backdrop to catch clicks and ensure visibility */}
          <div 
            className="fixed inset-0 bg-black/20" 
            style={{ zIndex: 2147483646 }}
            onClick={() => setActiveDropdown(null)}
          ></div>
          {/* Dropdown menu */}
          <div 
            className="fixed w-48 bg-red-600 border-4 border-yellow-400 rounded-lg shadow-2xl overflow-hidden"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              zIndex: 2147483647 // Maximum z-index value
            }}
          >
            <Link
              to={`/invoices/${activeDropdown}/edit`}
              className="flex items-center px-4 py-3 text-foreground hover:bg-red-700 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setActiveDropdown(null);
              }}
            >
              <Edit className="h-5 w-5 mr-3" />
              <span>Edit</span>
            </Link>
            {(() => {
              const invoice = invoices.find(inv => inv.id === activeDropdown);
              return invoice && canBeDeleted(invoice) && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openDeleteModal(invoice);
                    setActiveDropdown(null);
                  }}
                  className="flex items-center px-4 py-3 text-foreground hover:bg-red-700 transition-colors w-full text-left"
                >
                  <Trash2 className="h-5 w-5 mr-3" />
                  <span>Delete</span>
                </button>
              );
            })()}
          </div>
        </>,
        document.body
      )}
    </Layout>
  );
};

export default Invoices;
