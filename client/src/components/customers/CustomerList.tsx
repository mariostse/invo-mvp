import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Edit, 
  Trash2, 
  Eye, 
  MoreHorizontal,
  ChevronUp,
  ChevronDown,
  Check,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Globe,
  Calendar,
  Send,
  FileText,
  Smartphone,
  Monitor
} from 'lucide-react';
import { CustomerAttributes } from '../../types/customer';
import { SkeletonCustomerCard, SkeletonTable } from '../Skeleton';

interface CustomerListProps {
  customers: CustomerAttributes[];
  loading: boolean;
  onEdit: (customer: CustomerAttributes) => void;
  onDelete: (customerId: number) => void;
  onView: (customer: CustomerAttributes) => void;
  onSendInvoice?: (customer: CustomerAttributes) => void;
  onBulkSelect?: (customerIds: number[]) => void;
  selectedCustomers?: number[];
  showBulkActions?: boolean;
}

interface SortConfig {
  field: keyof CustomerAttributes;
  direction: 'ASC' | 'DESC';
}

const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  loading,
  onEdit,
  onDelete,
  onView,
  onSendInvoice,
  onBulkSelect,
  selectedCustomers = [],
  showBulkActions = false
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: 'createdAt', direction: 'DESC' });
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table' as 'table' | 'cards');
  const [expandedCustomer, setExpandedCustomer] = useState<number | null>(null);

  // Handle sorting
  const handleSort = (field: keyof CustomerAttributes) => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'ASC' ? 'DESC' : 'ASC'
    }));
  };

  // Sort customers based on current config
  const sortedCustomers = [...customers].sort((a, b) => {
    const aValue = a[sortConfig.field];
    const bValue = b[sortConfig.field];
    
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortConfig.direction === 'ASC' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (aValue instanceof Date && bValue instanceof Date) {
      return sortConfig.direction === 'ASC' 
        ? aValue.getTime() - bValue.getTime()
        : bValue.getTime() - aValue.getTime();
    }
    
    return sortConfig.direction === 'ASC' 
      ? (aValue > bValue ? 1 : -1)
      : (bValue > aValue ? 1 : -1);
  });

  // Handle bulk selection
  const handleBulkSelect = (customerId: number, selected: boolean) => {
    if (!onBulkSelect) return;
    
    if (selected) {
      onBulkSelect([...selectedCustomers, customerId]);
    } else {
      onBulkSelect(selectedCustomers.filter(id => id !== customerId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (!onBulkSelect) return;
    onBulkSelect(selected ? customers.map(c => c.id) : []);
  };

  // Get sort icon for column headers
  const getSortIcon = (field: keyof CustomerAttributes) => {
    if (sortConfig.field !== field) return null;
    return sortConfig.direction === 'ASC' ? (
      <ChevronUp className="h-4 w-4" />
    ) : (
      <ChevronDown className="h-4 w-4" />
    );
  };

  // Format date
  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get status badge styling
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Active' },
      inactive: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', label: 'Inactive' },
      archived: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Archived' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    );
  };

  // Loading skeleton
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonCustomerCard key={index} />
        ))}
      </div>
    );
  }

  // Empty state
  if (customers.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-4">
          <User className="h-12 w-12 text-foreground" />
        </div>
        <h3 className="text-lg font-medium text-muted-foreground mb-2">No customers found</h3>
        <p className="text-muted-foreground mb-6">Get started by adding your first customer to the system.</p>
        <div className="flex justify-center space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-foreground rounded-md hover:bg-blue-700 transition-colors">
            Add Customer
          </button>
          <button className="px-4 py-2 bg-muted text-muted-foreground rounded-md hover:bg-bg-hover transition-colors">
            Import Customers
          </button>
        </div>
      </div>
    );
  }

  // Table view
  if ((viewMode as string) === 'table') {
    return (
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        {/* View Mode Toggle */}
        <div className="p-4 border-b border-border bg-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">View Mode:</span>
              <div className="flex bg-gray-700 rounded-md p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1 text-xs rounded ${
                    (viewMode as string) === 'table'
                      ? 'bg-blue-600 text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1 text-xs rounded ${
                    (viewMode as string) === 'cards'
                      ? 'bg-blue-600 text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {customers.length} customer{customers.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                {/* Bulk Selection */}
                {showBulkActions && (
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.length === customers.length && customers.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </th>
                )}
                
                {/* Customer Name */}
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Customer</span>
                    {getSortIcon('name')}
                  </div>
                </th>
                
                {/* Email */}
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground"
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Email</span>
                    {getSortIcon('email')}
                  </div>
                </th>
                
                {/* Created Date */}
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Created</span>
                    {getSortIcon('createdAt')}
                  </div>
                </th>
                
                {/* Status */}
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Status</span>
                    {getSortIcon('name')}
                  </div>
                </th>
                
                {/* Actions */}
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-gray-700">
              {sortedCustomers.map((customer) => (
                <React.Fragment key={customer.id}>
                  {/* Main Row */}
                  <tr className="hover:bg-bg-hover/50 transition-colors">
                    {/* Bulk Selection */}
                    {showBulkActions && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedCustomers.includes(customer.id)}
                          onChange={(e) => handleBulkSelect(customer.id, e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </td>
                    )}
                    
                    {/* Customer Info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{
                            background: 'rgba(150, 255, 1, 0.08)',
                            border: '1px solid rgba(150, 255, 1, 0.2)'
                          }}>
                            <span className="text-sm font-medium text-white">
                              {customer.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-foreground">
                            {customer.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    {/* Email */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Mail className="mr-2 h-3 w-3 text-muted-foreground" />
                        {customer.email}
                      </div>
                    </td>
                    
                    {/* Created Date */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Calendar className="mr-2 h-3 w-3 text-muted-foreground" />
                        {customer.createdAt ? formatDate(customer.createdAt) : 'N/A'}
                      </div>
                    </td>
                    
                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-green-500 bg-green-500/10 text-green-400">
                        Active
                      </span>
                    </td>
                    
                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onView(customer)}
                          className="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-blue-500/20 transition-colors"
                          title="View customer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onEdit(customer)}
                          className="text-green-400 hover:text-green-300 p-1 rounded hover:bg-green-500/20 transition-colors"
                          title="Edit customer"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {onSendInvoice && (
                          <button
                            onClick={() => onSendInvoice(customer)}
                            className="text-purple-400 hover:text-purple-300 p-1 rounded hover:bg-purple-500/20 transition-colors"
                            title="Send invoice"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(customer.id)}
                          className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/20 transition-colors"
                          title="Delete customer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setExpandedCustomer(expandedCustomer === customer.id ? null : customer.id)}
                          className="text-muted-foreground hover:text-muted-foreground p-1 rounded hover:bg-muted/20 transition-colors"
                          title="More details"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded Details Row */}
                  {expandedCustomer === customer.id && (
                    <tr>
                      <td colSpan={showBulkActions ? 6 : 5} className="px-6 py-4 bg-gray-800/30">
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="space-y-4"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Contact Details */}

                            
                            {/* Business Details */}
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center">
                                <Building2 className="h-4 w-4 mr-2" />
                                Business Details
                              </h4>
                              <div className="space-y-2">
                                <div className="text-sm text-muted-foreground">
                                  <span className="text-muted-foreground">Payment Terms:</span> {customer.paymentTerms || 'Net 30'}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Cards view (mobile responsive)
  return (
    <div className="space-y-4">
      {/* View Mode Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">View Mode:</span>
          <div className="flex bg-gray-700 rounded-md p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-xs rounded ${
                viewMode === ('table' as const)
                  ? 'bg-blue-600 text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1 text-xs rounded ${
                viewMode === ('cards' as const)
                  ? 'bg-blue-600 text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          {customers.length} customer{customers.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedCustomers.map((customer) => (
          <motion.div
            key={customer.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-lg p-4 hover:border-gray-600 transition-colors"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 rounded-full flex items-center justify-center" style={{
                  background: 'rgba(150, 255, 1, 0.08)',
                  border: '1px solid rgba(150, 255, 1, 0.2)'
                }}>
                  <span className="text-lg font-medium text-white">
                    {customer.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-foreground">{customer.name}</h3>
                </div>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-green-500 bg-green-500/10 text-green-400">
                Active
              </span>
            </div>

            {/* Card Content */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Mail className="mr-2 h-3 w-3 text-muted-foreground" />
                {customer.email}
              </div>

              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-3 w-3 text-muted-foreground" />
                Created {customer.createdAt ? formatDate(customer.createdAt) : 'N/A'}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <CreditCard className="mr-2 h-3 w-3 text-muted-foreground" />
                {customer.paymentTerms} days
              </div>
            </div>

            {/* Card Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-700">
              <div className="flex space-x-1">
                <button
                  onClick={() => onView(customer)}
                  className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-colors"
                  title="View"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onEdit(customer)}
                  className="p-2 text-green-400 hover:text-green-300 hover:bg-green-500/20 rounded transition-colors"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </button>
                {onSendInvoice && (
                  <button
                    onClick={() => onSendInvoice(customer)}
                    className="p-2 text-purple-400 hover:text-purple-300 hover:bg-purple-500/20 rounded transition-colors"
                    title="Send Invoice"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                onClick={() => onDelete(customer.id)}
                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Bulk Selection for Cards */}
            {showBulkActions && (
              <div className="mt-3 pt-3 border-t border-gray-700">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCustomers.includes(customer.id)}
                    onChange={(e) => handleBulkSelect(customer.id, e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-xs text-muted-foreground">Select for bulk action</span>
                </label>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CustomerList;
