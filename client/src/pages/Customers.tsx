import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Download,
  RefreshCw,
  Users,
  Eye,
  Edit,
  Trash2,
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useCustomers } from '../contexts/CustomerContext';
import {
  CustomerAttributes,
  CustomerFormData,
  CustomerBulkOperation,
  CustomerExportOptions
} from '../types/customer';
import CustomerForm from '../components/customers/CustomerForm';
import CustomerTable from '../components/CustomerTable';
import CustomerBulkOperations from '../components/CustomerBulkOperations';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';
import StandardDropdown from '../components/common/StandardDropdown';

interface CustomersPageProps {}

const Customers: React.FC<CustomersPageProps> = () => {
  const {
    customers,
    loading,
    error,
    pagination,
    search,
    sortBy,
    sortOrder,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    setSearch,
    setSort,
    clearError
  } = useCustomers();

  // Local state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerAttributes | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerAttributes | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<CustomerAttributes | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<number[] | null>(null);
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    dateRange: '',
    sortBy: 'name'
  });
  
  // Local pagination state to prevent page refresh
  const [localCurrentPage, setLocalCurrentPage] = useState(pagination.currentPage);

  // Sync local pagination state with context pagination
  useEffect(() => {
    setLocalCurrentPage(pagination.currentPage);
  }, [pagination.currentPage]);

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSearch(query);
    fetchCustomers(1, pagination.itemsPerPage); // Reset to first page when searching
  };

  // Handle filter changes
  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    // Apply filters here - you can implement the actual filtering logic
    fetchCustomers(1, pagination.itemsPerPage);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      status: '',
      dateRange: '',
      sortBy: 'name'
    });
    setSearchQuery('');
    setSearch('');
    fetchCustomers(1, pagination.itemsPerPage);
  };



  // Handle sort
  const handleSort = (field: string) => {
    const newOrder = sortBy === field && sortOrder === 'ASC' ? 'DESC' : 'ASC';
    setSort(field, newOrder);
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    // Update local state immediately to prevent page refresh
    setLocalCurrentPage(page);
    // Then fetch the data
    fetchCustomers(page, pagination.itemsPerPage);
  };

  // Handle form submission
  const handleFormSubmit = async (formData: CustomerFormData) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, formData);
      } else {
        await createCustomer(formData);
      }
      setIsFormOpen(false);
      setEditingCustomer(null);
      // Refresh the list
      fetchCustomers(pagination.currentPage, pagination.itemsPerPage);
    } catch (error) {
      console.error('Form submission failed:', error);
      // Propagate the error so the form can stop showing success state
      throw error;
    }
  };

  // Handle edit customer
  const handleEdit = (customer: CustomerAttributes) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  // Handle view customer
  const handleView = (customer: CustomerAttributes) => {
    setViewingCustomer(customer);
    // You can implement a view modal here or navigate to a detail page
    console.log('Viewing customer:', customer);
  };

  // Handle delete customer
  const handleDelete = async (customerId: number) => {
    try {
      await deleteCustomer(customerId);
      setDeleteConfirm(null);
      // Refresh the list
      fetchCustomers(pagination.currentPage, pagination.itemsPerPage);
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  // Handle bulk operations
  const handleBulkOperation = async (operation: CustomerBulkOperation) => {
    try {
      switch (operation.operation) {
        case 'delete':
          setBulkDeleteConfirm(operation.customerIds);
          break;
        case 'status_update':
          // Implement bulk status update
          console.log('Bulk status update:', operation);
          break;
        case 'export':
          await handleBulkExport(operation.data as CustomerExportOptions);
          break;
        default:
          console.warn('Unknown bulk operation:', operation);
      }
    } catch (error) {
      console.error('Bulk operation failed:', error);
    }
  };

  // Handle bulk export
  const handleBulkExport = async (exportOptions: CustomerExportOptions) => {
    setIsExporting(true);
    try {
      // Implement export logic here
      console.log('Exporting customers:', exportOptions);
      
      // Simulate export delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Clear selection after export
      setSelectedCustomers([]);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Handle bulk delete confirmation
  const handleBulkDelete = async () => {
    if (!bulkDeleteConfirm) return;
    
    try {
      // Implement bulk delete logic here
      console.log('Bulk deleting customers:', bulkDeleteConfirm);
      
      // Clear selection and confirmation
      setSelectedCustomers([]);
      setBulkDeleteConfirm(null);
      
      // Refresh the list
      fetchCustomers(pagination.currentPage, pagination.itemsPerPage);
    } catch (error) {
      console.error('Bulk delete failed:', error);
    }
  };

  // Handle customer selection
  const handleCustomerSelect = (customerId: number, selected: boolean) => {
    if (selected) {
      setSelectedCustomers(prev => [...prev, customerId]);
    } else {
      setSelectedCustomers(prev => prev.filter(id => id !== customerId));
    }
  };

  // Handle select all
  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedCustomers(customers.map((c: CustomerAttributes) => c.id));
    } else {
      setSelectedCustomers([]);
    }
  };

  // Export function
  const handleExport = async (type: string) => {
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

  // Format date
  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <motion.div
          key="customers-content"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-6"
        >
            {/* Header Section */}
            <PageHeader
              title="Customer List"
              subtitle="Manage your customer database and contact information"
            >
              <div className="flex items-center space-x-3">
                <motion.button
                  onClick={() => handleExport('customers')}
                  className="btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
                  style={{ outline: 'none', boxShadow: 'none' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.1 }}
                >
                  <Download className="h-4 w-4" />
                  <span>Export Customers</span>
                </motion.button>
                <motion.button
                  onClick={() => {
                    setEditingCustomer(null);
                    setIsFormOpen(true);
                  }}
                  className="btn btn-primary btn-sm flex items-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.1 }}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Customer</span>
                </motion.button>
              </div>
            </PageHeader>

        {/* Search and Filters Bar */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="bg-card border border-border rounded-lg p-4">
            {/* Main Search Bar */}
            <div className="flex items-center space-x-4">
              {/* Search Input */}
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search customers by name, email, or company..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="border border-border rounded-full w-full pr-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                  style={{ paddingLeft: '52px', backgroundColor: '#4A5568' }}
                />
              </div>

              {/* Filters Toggle Button */}
              <motion.button
                onClick={() => setShowFilters(!showFilters)}
                className={`btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 ${
                  showFilters ? 'border-primary text-primary' : ''
                }`}
                style={{ outline: 'none', boxShadow: 'none' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Filter className="h-4 w-4" />
                <span>More Filters</span>
                {showFilters ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </motion.button>

              {/* Clear Filters Button */}
              {(searchQuery || filters.status || filters.dateRange) && (
                <motion.button
                  onClick={clearFilters}
                  className="btn btn-ghost btn-sm flex items-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                </motion.button>
              )}
            </div>

            {/* Expandable Filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Status Filter */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Status
                        </label>
                        <StandardDropdown
                          options={[
                            { value: '', label: 'All Statuses' },
                            { value: 'active', label: 'Active' },
                            { value: 'inactive', label: 'Inactive' },
                            { value: 'archived', label: 'Archived' }
                          ]}
                          value={filters.status}
                          onChange={(value) => handleFilterChange('status', value)}
                        />
                      </div>

                      {/* Date Range Filter */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Date Range
                        </label>
                        <StandardDropdown
                          options={[
                            { value: '', label: 'All Time' },
                            { value: 'today', label: 'Today' },
                            { value: 'week', label: 'This Week' },
                            { value: 'month', label: 'This Month' },
                            { value: 'quarter', label: 'This Quarter' },
                            { value: 'year', label: 'This Year' }
                          ]}
                          value={filters.dateRange}
                          onChange={(value) => handleFilterChange('dateRange', value)}
                        />
                      </div>

                      {/* Sort By Filter */}
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Sort By
                        </label>
                        <StandardDropdown
                          options={[
                            { value: 'name', label: 'Name' },
                            { value: 'email', label: 'Email' },
                            { value: 'createdAt', label: 'Date Created' },
                            { value: 'status', label: 'Status' }
                          ]}
                          value={filters.sortBy}
                          onChange={(value) => handleFilterChange('sortBy', value)}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-red-900/20 border border-red-700 rounded-md p-4"
            >
              <div className="flex">
                <div className="flex-shrink-0">
                  <div className="h-5 w-5 text-red-400">⚠️</div>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-300">{error}</p>
                </div>
                <div className="ml-auto pl-3">
                  <button
                    onClick={clearError}
                    className="text-red-400 hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bulk Operations */}
        <AnimatePresence>
          {selectedCustomers.length > 0 && (
            <CustomerBulkOperations
              selectedCustomers={selectedCustomers}
              onBulkOperation={handleBulkOperation}
              onClearSelection={() => setSelectedCustomers([])}
            />
          )}
        </AnimatePresence>

        {/* Customers Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className={`transition-[margin] duration-300 ${isFormOpen ? 'mr-[24rem]' : ''}`}>
          <CustomerTable
            customers={customers}
            selectedCustomers={selectedCustomers}
            onCustomerSelect={handleCustomerSelect}
            onSelectAll={handleSelectAll}
            onEdit={handleEdit}
            onDelete={(customer) => setDeleteConfirm(customer)}
            onView={handleView}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
            loading={loading}
            pagination={{
              currentPage: localCurrentPage,
              totalPages: pagination.totalPages,
              totalItems: pagination.totalItems
            }}
            onPageChange={handlePageChange}
          />
          </div>
        </motion.div>
        </motion.div>
        </AnimatePresence>

      {/* Customer Form Modal - slides from right */}
      <CustomerForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCustomer(null);
        }}
        customer={editingCustomer as any}
        onSubmit={handleFormSubmit}
        loading={loading}
        mode={editingCustomer ? 'edit' : 'create'}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div 
              className="absolute inset-0 bg-black bg-opacity-50" 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div 
              className="relative card-modern p-6 max-w-md mx-4 selected-lime"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <h3 className="text-lg font-medium text-white mb-4">
                Delete Customer
              </h3>
              <p className="text-sm text-gray-300 mb-6">
                Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? 
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <motion.button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={() => handleDelete(deleteConfirm.id)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Delete Confirmation Modal */}
      <AnimatePresence>
        {bulkDeleteConfirm && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div 
              className="absolute inset-0 bg-black bg-opacity-50" 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div 
              className="relative card-modern p-6 max-w-md mx-4 selected-lime"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <h3 className="text-lg font-medium text-white mb-4">
                Bulk Delete Customers
              </h3>
              <p className="text-sm text-gray-300 mb-6">
                Are you sure you want to delete <strong>{bulkDeleteConfirm.length} customers</strong>? 
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <motion.button
                  onClick={() => setBulkDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleBulkDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Delete {bulkDeleteConfirm.length} Customers
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Export Loading Overlay */}
      <AnimatePresence>
        {isExporting && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div 
              className="card-modern p-8 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-white mb-2">Exporting Customers</h3>
              <p className="text-sm text-gray-300">Please wait while we prepare your export...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
};

export default Customers;
