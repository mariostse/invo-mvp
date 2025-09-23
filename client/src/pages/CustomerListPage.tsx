import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Download,
  RefreshCw,
  Users,
  Building2,
  ChevronDown
} from 'lucide-react';
import { Button, Input, NativeSelect, Modal, NotificationProvider } from '../common/components/ui';
import CustomerCard from '../components/customers/CustomerCard';
import SimpleCustomerForm from '../components/customers/SimpleCustomerForm';
import { CustomerAttributes } from '../common/types/customer';
import { authenticatedRequest } from '../common/utils/api';

interface CustomerListPageProps {
  onCreateInvoice?: (customer: CustomerAttributes) => void;
}

const CustomerListPage: React.FC<CustomerListPageProps> = ({ onCreateInvoice }) => {
  const [customers, setCustomers] = useState<CustomerAttributes[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<string>('DESC');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerAttributes | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerAttributes | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Helper functions for dropdown display text
  const getStatusDisplayText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'all': 'All Status',
      'active': 'Active',
      'inactive': 'Inactive',
      'archived': 'Archived'
    };
    return statusMap[status] || 'All Status';
  };

  const getSortDisplayText = (sortBy: string, sortOrder: string) => {
    const sortMap: { [key: string]: string } = {
      'created_at-DESC': 'Newest First',
      'created_at-ASC': 'Oldest First',
      'name-ASC': 'Name A-Z',
      'name-DESC': 'Name Z-A',
      'email-ASC': 'Email A-Z',
      'email-DESC': 'Email Z-A'
    };
    return sortMap[`${sortBy}-${sortOrder}`] || 'Newest First';
  };

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        sortBy,
        sortOrder
      });

      const data = await authenticatedRequest(`/customers?${params}`);
      setCustomers(data.customers || []);
      setPagination(data.pagination || pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [pagination.page, pagination.limit, searchQuery, statusFilter, sortBy, sortOrder]);

  // Initial load
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('[data-dropdown]')) {
        setShowStatusDropdown(false);
        setShowSortDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (pagination.page !== 1) {
        setPagination(prev => ({ ...prev, page: 1 }));
      } else {
        fetchCustomers();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  // Handle customer actions
  const handleCreateCustomer = async (formData: any) => {
    try {
      console.log('handleCreateCustomer called with:', formData);
      
      // Transform simplified form data to match API expectations
      const customerData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || '',
        address: `${formData.streetAddress || ''}, ${formData.city || ''}, ${formData.postcode || ''}, ${formData.country || ''}`.replace(/^,\s*/, '').replace(/,\s*$/, ''),
        notes: formData.notes || ''
      };

      console.log('Sending customer data:', customerData);

      const newCustomer = await authenticatedRequest('/customers', {
        method: 'POST',
        body: customerData
      });

      console.log('Customer created successfully:', newCustomer);
      setShowCreateModal(false);
      fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
      throw err; // Re-throw for the form to handle
    }
  };

  const handleEditCustomer = async (formData: any) => {
    if (!editingCustomer) return;

    try {
      // Transform simplified form data to match API expectations
      const customerData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || '',
        address: `${formData.streetAddress || ''}, ${formData.city || ''}, ${formData.postcode || ''}, ${formData.country || ''}`.replace(/^,\s*/, '').replace(/,\s*$/, ''),
        notes: formData.notes || ''
      };

      const updatedCustomer = await authenticatedRequest(`/customers/${editingCustomer.id}`, {
        method: 'PUT',
        body: customerData
      });

      setEditingCustomer(null);
      fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
      throw err; // Re-throw for the form to handle
    }
  };

  const handleDeleteCustomer = async () => {
    if (!deletingCustomer) return;

    try {
      await authenticatedRequest(`/customers/${deletingCustomer.id}`, {
        method: 'DELETE'
      });

      setDeletingCustomer(null);
      fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    }
  };

  const handleCreateInvoice = (customer: CustomerAttributes) => {
    if (onCreateInvoice) {
      onCreateInvoice(customer);
    } else {
      // Navigate to invoice creation page with customer pre-filled
      window.location.href = `/?customerId=${customer.id}`;
    }
  };

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="bg-card rounded-lg border border-border p-6 animate-pulse">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-muted rounded-lg"></div>
            <div className="flex-1">
              <div className="h-5 bg-muted rounded mb-2"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
          </div>
          <div className="h-20 bg-muted rounded mb-4"></div>
          <div className="flex space-x-2">
            <div className="h-8 bg-muted rounded flex-1"></div>
            <div className="h-8 w-8 bg-muted rounded"></div>
            <div className="h-8 w-8 bg-muted rounded"></div>
          </div>
        </div>
      ))}
    </div>
  );

  // Empty state
  const EmptyState = () => (
    <div className="text-center py-12">
      <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="text-lg font-medium text-foreground mb-2">No customers found</h3>
      <p className="text-muted-foreground mb-6">
        {searchQuery || statusFilter !== 'all' 
          ? 'Try adjusting your search or filter criteria.'
          : 'Get started by creating your first customer.'
        }
      </p>
      {!searchQuery && statusFilter === 'all' && (
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary flex items-center space-x-2 mx-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Create Customer</span>
        </button>
      )}
    </div>
  );

  return (
    <NotificationProvider>
      {/* Full-page loading spinner - only for initial load */}
      {initialLoading ? (
        <div className="min-h-screen bg-background text-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading customers...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
        {/* Header */}
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
        <div>
          <h1 className="text-2xl font-bold text-white">Customers</h1>
          <p className="text-gray-400">
            Manage your customer relationships and track their invoice history
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="btn btn-outline btn-sm flex items-center space-x-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        </div>
        </motion.div>

      {/* Filters and Search */}
      <motion.div 
        className="bg-card rounded-lg border border-border p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e: any) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-full text-sm text-foreground focus:outline-none focus:border-primary"
                style={{ backgroundColor: 'var(--input)' }}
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
                      { value: 'active', label: 'Active' },
                      { value: 'inactive', label: 'Inactive' },
                      { value: 'archived', label: 'Archived' }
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
                    className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[140px]"
                  >
                    {[
                      { value: 'created_at-DESC', label: 'Newest First' },
                      { value: 'created_at-ASC', label: 'Oldest First' },
                      { value: 'name-ASC', label: 'Name A-Z' },
                      { value: 'name-DESC', label: 'Name Z-A' },
                      { value: 'email-ASC', label: 'Email A-Z' },
                      { value: 'email-DESC', label: 'Email Z-A' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          const [sort, order] = option.value.split('-');
                          setSortBy(sort);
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
          </div>
        </div>
      </motion.div>

      {/* Error State */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-destructive text-sm">{error}</div>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-destructive hover:text-destructive/80"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Customer Grid/List */}
      <motion.div 
        className="min-h-96"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        {loading && !initialLoading ? (
          <LoadingSkeleton />
        ) : customers.length === 0 ? (
          <EmptyState />
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-2'
          }>
            {customers.map((customer, index) => (
              <motion.div
                key={customer.id}
                initial={viewMode === 'grid' 
                  ? { opacity: 0, y: 10, scale: 0.98 }
                  : { opacity: 0, y: 5, scale: 0.99 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={viewMode === 'grid'
                  ? { duration: 0.15, delay: index * 0.02 }
                  : { duration: 0.1, delay: index * 0.01 }
                }
              >
                <CustomerCard
                  customer={customer}
                  viewMode={viewMode}
                  onEdit={setEditingCustomer}
                  onDelete={setDeletingCustomer}
                  onCreateInvoice={handleCreateInvoice}
                  onViewDetails={(customer: any) => {
                    // Navigate to customer details page
                    window.location.href = `/customers/${customer.id}`;
                  }}
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <motion.div 
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="text-sm text-muted-foreground">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total} customers
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <span className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.pages}
            </span>
            
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </motion.div>
      )}

      {/* Modals */}
      <SimpleCustomerForm
        isOpen={showCreateModal}
        onSubmit={handleCreateCustomer}
        onCancel={() => setShowCreateModal(false)}
        isSubmitting={loading}
      />

      <SimpleCustomerForm
        isOpen={!!editingCustomer}
        customer={editingCustomer}
        onSubmit={handleEditCustomer}
        onCancel={() => setEditingCustomer(null)}
        isSubmitting={loading}
      />

      <Modal
        isOpen={!!deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        title="Delete Customer"
      >
        {deletingCustomer && (
          <div className="space-y-4">
            <p className="text-foreground">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-primary">
                {deletingCustomer.name}
              </span>?
            </p>
            <p className="text-sm text-muted-foreground">
              This action cannot be undone. If this customer has invoices, 
              you may not be able to delete them.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeletingCustomer(null)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCustomer}
                className="btn btn-danger"
              >
                Delete Customer
              </button>
            </div>
          </div>
        )}
      </Modal>
        </div>
      )}
    </NotificationProvider>
  );
};

export default CustomerListPage;
