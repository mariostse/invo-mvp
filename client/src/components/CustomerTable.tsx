import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Edit, 
  Trash2, 
  Eye, 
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
  Star,
  MoreVertical
} from 'lucide-react';
import { CustomerAttributes } from '../types/customer';
import { formatDate } from '../common/utils/dateUtils';

interface CustomerTableProps {
  customers: CustomerAttributes[];
  selectedCustomers: number[];
  onCustomerSelect: (customerId: number, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onEdit: (customer: CustomerAttributes) => void;
  onDelete: (customer: CustomerAttributes) => void;
  onView: (customer: CustomerAttributes) => void;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort?: (field: string) => void;
  loading?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  };
  onPageChange?: (page: number) => void;
}

const CustomerTable: React.FC<CustomerTableProps> = ({
  customers,
  selectedCustomers,
  onCustomerSelect,
  onSelectAll,
  onEdit,
  onDelete,
  onView,
  sortBy,
  sortOrder,
  onSort,
  loading = false,
  pagination,
  onPageChange
}) => {
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const navigate = useNavigate();

  const isAllSelected = customers.length > 0 && selectedCustomers.length === customers.length;
  const isIndeterminate = selectedCustomers.length > 0 && selectedCustomers.length < customers.length;

  const handleSelectAll = () => {
    onSelectAll(!isAllSelected);
  };

  const handleViewCustomerInvoices = (customer: CustomerAttributes) => {
    // Navigate to invoices page with customer filter
    navigate(`/invoices?customer=${customer.id}&customerName=${encodeURIComponent(customer.name)}`);
  };

  const getSortIcon = (field: string) => {
    if (sortBy !== field) return null;
    return sortOrder === 'ASC' ? (
      <ChevronUp className="h-4 w-4 text-lime-400" />
    ) : (
      <ChevronDown className="h-4 w-4 text-lime-400" />
    );
  };

  const formatCurrency = (amount?: number, currency = 'USD') => {
    if (amount === undefined || amount === null) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'inactive':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'archived':
        return 'bg-gray-500/20 text-muted-foreground border-gray-500/30';
      default:
        return 'bg-gray-500/20 text-muted-foreground border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'inactive':
        return 'Inactive';
      case 'archived':
        return 'Archived';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-2 text-sm font-medium text-muted-foreground">No customers found</h3>
        <p className="mt-1 text-sm text-gray-500">Get started by creating your first customer.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table Header */}
      <div className="hidden md:flex items-center px-8 py-3 bg-card border border-border rounded-lg text-sm font-medium text-white">
        <div className="w-8"></div> {/* Checkbox column */}
        <div className="w-10"></div> {/* Icon column */}
        <div className="w-1/4 text-sm font-semibold text-white">Customer</div>
        <div className="w-1/4 text-sm font-semibold text-white">Contact</div>
        <div className="w-1/5 text-sm font-semibold text-white">Business address</div>
        <div className="w-1/8 text-sm font-semibold text-white pr-4 text-center">Status</div>
        <div className="w-1/6 text-sm font-semibold text-white pl-4">Created</div>
        <div className="w-16 text-right text-sm font-semibold text-white">Actions</div>
      </div>

      {/* Customer Cards */}
      {customers.map((customer) => (
        <div 
          key={customer.id} 
          className={`bg-card border border-border rounded-xl transition-all duration-200 group ${
            activeDropdown ? 'cursor-default' : 'cursor-pointer hover:border-lime-500/40 hover:translate-y-[-2px]'
          }`}
          onClick={() => {
            if (!activeDropdown) {
              navigate(`/customers/${customer.id}`);
            }
          }}
        >
          {/* Mobile View */}
          <div className="block md:hidden p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  className="rounded border-border bg-secondary text-primary focus:ring-primary focus:ring-offset-background"
                  checked={selectedCustomers.includes(customer.id)}
                  onChange={(e) => {
                    e.stopPropagation();
                    onCustomerSelect(customer.id, e.target.checked);
                  }}
                />
                <div className="flex-shrink-0 h-10 w-10">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{
                    background: 'rgba(150, 255, 1, 0.08)',
                    border: '1px solid rgba(150, 255, 1, 0.2)'
                  }}>
                    <span className="text-sm font-semibold text-white">
                      {(customer.name || '?').charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground leading-tight">{customer.name}</div>
                  <div className="text-sm text-muted-foreground mt-1">{customer.createdAt ? formatDate(customer.createdAt) : 'N/A'}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  className="text-muted-foreground hover:text-yellow-400 transition-colors p-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Star className="h-4 w-4" />
                </button>
                <div className="relative dropdown-container">
                  <button
                    className="text-muted-foreground hover:text-muted-foreground transition-colors p-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (activeDropdown === customer.id) {
                        setActiveDropdown(null);
                      } else {
                        setActiveDropdown(customer.id);
                      }
                    }}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 mb-4">
              <div className="flex-shrink-0 h-8 w-8">
                <div className="h-8 w-8 rounded-full flex items-center justify-center">
                  <Mail className="h-4 w-4 text-foreground" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-foreground truncate leading-tight">
                  {customer.email}
                </div>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-1">
                  <CreditCard className="h-4 w-4" />
                  <span className="truncate">{customer.paymentTerms || 'Net 30'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium border border-green-500 bg-green-500/10 text-green-400">
                Active
              </span>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">
                  Created: {customer.createdAt ? formatDate(customer.createdAt) : 'N/A'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-700">
              <div className="flex space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewCustomerInvoices(customer);
                  }}
                  className="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-blue-500/20 transition-colors"
                  title="View customer invoices"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(customer);
                  }}
                  className="text-green-400 hover:text-green-300 p-1 rounded hover:bg-green-500/20 transition-colors"
                  title="Edit customer"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(customer);
                  }}
                  className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/20 transition-colors"
                  title="Delete customer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="text-xs text-gray-500">
                ID: {customer.id}
              </div>
            </div>
          </div>

          {/* Desktop View - Row Layout */}
          <div className="hidden md:flex items-center px-8 py-6">
            <div className="w-8">
              <input
                type="checkbox"
                className="rounded border-border bg-input text-primary focus:ring-primary focus:ring-offset-background"
                checked={selectedCustomers.includes(customer.id)}
                onChange={(e) => {
                  e.stopPropagation();
                  onCustomerSelect(customer.id, e.target.checked);
                }}
              />
            </div>
            
            <div className="w-10 flex-shrink-0 mr-4">
              <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{
                background: 'rgba(150, 255, 1, 0.08)',
                border: '1px solid rgba(150, 255, 1, 0.2)'
              }}>
                <span className="text-sm font-semibold text-white">
                  {(customer.name || '?').charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
            
            <div className="w-1/4">
              <div className="text-sm font-semibold text-foreground leading-tight">{customer.name}</div>
              <div className="text-sm text-muted-foreground mt-1">{customer.createdAt ? formatDate(customer.createdAt) : 'N/A'}</div>
            </div>
            
            <div className="w-1/4">
              <div className="text-sm font-semibold text-foreground truncate leading-tight">
                {customer.email}
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-1">
                <CreditCard className="h-4 w-4" />
                <span className="truncate">{customer.paymentTerms || 'Net 30'}</span>
              </div>
            </div>
            
            <div className="w-1/5 text-sm text-muted-foreground leading-tight pr-4">
              {customer.address ? (
                <div className="space-y-0.5">
                  {String(customer.address)
                    .split(',')
                    .map((part, idx) => (
                      <div key={idx} className="whitespace-normal break-words">{part.trim()}</div>
                    ))}
                </div>
              ) : (
                'N/A'
              )}
            </div>
            
            <div className="w-1/8 flex items-center justify-center">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium border border-green-500 bg-green-500/10 text-green-400">
                Active
              </span>
            </div>
            
            <div className="w-1/6 text-sm text-muted-foreground leading-tight pl-4">
              {customer.createdAt ? formatDate(customer.createdAt) : 'N/A'}
            </div>
            
            <div className="w-16 flex items-center justify-end space-x-1">
              <button
                className="text-muted-foreground hover:text-yellow-400 transition-colors p-1"
                onClick={(e) => e.stopPropagation()}
              >
                <Star className="h-4 w-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewCustomerInvoices(customer);
                }}
                className="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-blue-500/20 transition-colors"
                title="View customer invoices"
              >
                <Eye className="h-4 w-4" />
              </button>
              <div className="relative dropdown-container">
                <button
                  className="text-muted-foreground hover:text-muted-foreground transition-colors p-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (activeDropdown === customer.id) {
                      setActiveDropdown(null);
                    } else {
                      setActiveDropdown(customer.id);
                    }
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      ))}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-700">
          <div className="text-sm text-muted-foreground">
            Showing page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalItems} total)
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange && onPageChange(Math.max(pagination.currentPage - 1, 1))}
              disabled={pagination.currentPage === 1}
              className="btn btn-sm btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {/* Page Numbers */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum: number;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.currentPage <= 3) {
                  pageNum = i + 1;
                } else if (pagination.currentPage >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = pagination.currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => onPageChange && onPageChange(pageNum)}
                    className={`px-3 py-1 text-sm rounded transition-colors duration-200 ${
                      pagination.currentPage === pageNum
                        ? 'bg-lime-600 text-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-bg-hover'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => onPageChange && onPageChange(Math.min(pagination.currentPage + 1, pagination.totalPages))}
              disabled={pagination.currentPage === pagination.totalPages}
              className="btn btn-sm btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerTable;
