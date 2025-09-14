import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronDown, 
  ChevronUp, 
  User, 
  Building2, 
  Mail, 
  Phone, 
  MapPin,
  DollarSign,
  FileText,
  Calendar,
  Edit,
  MessageSquare
} from 'lucide-react';
import { CustomerAttributes } from '../types/customer';
import CustomerProfileView from './CustomerProfileView';

interface CustomerCardProps {
  customer: CustomerAttributes;
  onEdit?: (customer: CustomerAttributes) => void;
  onMessage?: (customer: CustomerAttributes) => void;
  className?: string;
}

const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  onEdit,
  onMessage,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showProfileView, setShowProfileView] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Mock financial data - in real app, this would come from API
  const mockStats = {
    totalPaid: 125000,
    totalDue: 15000,
    recentInvoices: 3,
    lastPaymentDate: '2024-01-15'
  };

  return (
    <>
      <motion.div
        className={`bg-card rounded-xl border border-border overflow-hidden transition-all duration-300 ${className}`}
        whileHover={{ scale: 1.02 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Main Card Content */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{
                background: 'rgba(150, 255, 1, 0.08)',
                border: '1px solid rgba(150, 255, 1, 0.2)'
              }}>
                <span className="text-white font-bold text-sm">
                  {(customer.name || '?').charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{customer.name}</h3>
                <p className="text-xs text-muted-foreground">{customer.email}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {onEdit && (
                <button
                  onClick={() => onEdit(customer)}
                  className="p-1.5 rounded-lg bg-muted hover:bg-bg-hover text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Edit className="w-3 h-3" />
                </button>
              )}
              {onMessage && (
                <button
                  onClick={() => onMessage(customer)}
                  className="p-1.5 rounded-lg bg-muted hover:bg-bg-hover text-muted-foreground hover:text-foreground transition-colors"
                >
                  <MessageSquare className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 rounded-lg bg-muted hover:bg-bg-hover text-muted-foreground hover:text-foreground transition-colors"
              >
                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="text-center">
              <div className="text-lg font-bold text-primary">{formatCurrency(mockStats.totalPaid)}</div>
              <div className="text-xs text-muted-foreground">Total Paid</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-info">{formatCurrency(mockStats.totalDue)}</div>
              <div className="text-xs text-muted-foreground">Outstanding</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-bold text-warning">{mockStats.recentInvoices}</div>
              <div className="text-xs text-muted-foreground">Recent Invoices</div>
            </div>
          </div>

          {/* Expandable Content */}
          <motion.div
            initial={false}
            animate={{ height: isExpanded ? 'auto' : 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="pt-4 border-t border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Contact Info */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Contact Information</h4>
                  <div className="space-y-2">
                    {customer.address && (
                      <div className="flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-300">{customer.address}</span>
                      </div>
                    )}
                    {customer.phone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-300">{customer.phone}</span>
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-300">{customer.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Info */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Payment Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Terms:</span>
                      <span className="text-sm text-gray-300">{customer.paymentTerms || 'Net 30'} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Last Payment:</span>
                      <span className="text-sm text-gray-300">{formatDate(mockStats.lastPaymentDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Customer Since:</span>
                      <span className="text-sm text-gray-300">
                        {customer.createdAt ? formatDate(customer.createdAt.toISOString()) : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowProfileView(true)}
                    className="px-4 py-2 bg-lime-500 hover:bg-lime-600 text-foreground rounded-lg text-sm font-medium transition-colors"
                  >
                    View Full Profile
                  </button>
                  <button
                    onClick={() => {/* Navigate to invoices */}}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm font-medium transition-colors"
                  >
                    View Invoices
                  </button>
                </div>
                <div className="text-xs text-gray-500">
                  ID: {customer.id}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Customer Profile View Modal */}
      <CustomerProfileView
        customer={customer}
        isOpen={showProfileView}
        onClose={() => setShowProfileView(false)}
        onEdit={onEdit}
      />
    </>
  );
};

export default CustomerCard;
