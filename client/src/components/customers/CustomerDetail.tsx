import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Edit, 
  Archive, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Building2, 
  CreditCard, 
  Calendar, 
  DollarSign, 
  FileText, 
  Clock, 
  User, 
  Plus,
  ExternalLink,
  Copy,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  ChevronRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { CustomerAttributes } from '../../types/customer';

interface CustomerDetailProps {
  customer: CustomerAttributes;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  amount: number;
  status: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string;
  issueDate: string;
}

interface Payment {
  id: number;
  amount: number;
  paymentDate: string;
  method: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  reference: string;
}

interface Activity {
  id: number;
  type: 'invoice_created' | 'invoice_sent' | 'payment_received' | 'customer_updated' | 'note_added';
  description: string;
  timestamp: string;
  amount?: number;
  status?: string;
}

const CustomerDetail: React.FC<CustomerDetailProps> = ({
  customer,
  isOpen,
  onClose,
  onEdit
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'payments' | 'activity'>('overview');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['contact', 'addresses']));
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Mock data - in real app, this would come from API
  const [recentInvoices] = useState<Invoice[]>([
    {
      id: 1,
      invoiceNumber: 'INV-2024-001',
      amount: 1250.00,
      status: 'paid',
      dueDate: '2024-01-15',
      issueDate: '2024-01-01'
    },
    {
      id: 2,
      invoiceNumber: 'INV-2024-002',
      amount: 875.50,
      status: 'overdue',
      dueDate: '2024-01-30',
      issueDate: '2024-01-15'
    },
    {
      id: 3,
      invoiceNumber: 'INV-2024-003',
      amount: 2100.00,
      status: 'sent',
      dueDate: '2024-02-15',
      issueDate: '2024-02-01'
    }
  ]);

  const [paymentHistory] = useState<Payment[]>([
    {
      id: 1,
      amount: 1250.00,
      paymentDate: '2024-01-10',
      method: 'stripe',
      status: 'completed',
      reference: 'ch_1234567890'
    },
    {
      id: 2,
      amount: 500.00,
      paymentDate: '2024-01-05',
      method: 'bank_transfer',
      status: 'completed',
      reference: 'BT-2024-001'
    }
  ]);

  const [activityTimeline] = useState<Activity[]>([
    {
      id: 1,
      type: 'invoice_created',
      description: 'Invoice INV-2024-003 created',
      timestamp: '2024-02-01T10:30:00Z',
      amount: 2100.00
    },
    {
      id: 2,
      type: 'payment_received',
      description: 'Payment received for INV-2024-001',
      timestamp: '2024-01-10T14:15:00Z',
      amount: 1250.00
    },
    {
      id: 3,
      type: 'customer_updated',
      description: 'Customer information updated',
      timestamp: '2024-01-05T09:45:00Z'
    },
    {
      id: 4,
      type: 'invoice_sent',
      description: 'Invoice INV-2024-002 sent to customer',
      timestamp: '2024-01-15T16:20:00Z'
    }
  ]);

  // Calculate summary statistics
  const totalInvoiced = recentInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalPaid = paymentHistory.reduce((sum, payment) => sum + payment.amount, 0);
  const outstandingAmount = totalInvoiced - totalPaid;
  const overdueInvoices = recentInvoices.filter(inv => inv.status === 'overdue');
  const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  // Handle section expansion toggle
  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  // Handle field copying
  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  // Format currency
  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get status badge styling
  const getStatusBadge = (status: string, type: 'invoice' | 'payment' = 'invoice') => {
    const statusConfig = {
      invoice: {
        draft: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Draft' },
        sent: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'Sent' },
        viewed: { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'Viewed' },
        paid: { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Paid' },
        overdue: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Overdue' },
        cancelled: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Cancelled' }
      },
      payment: {
        pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', label: 'Pending' },
        completed: { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Completed' },
        failed: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Failed' },
        refunded: { color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', label: 'Refunded' },
        cancelled: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Cancelled' }
      }
    };
    
    const config = statusConfig[type]?.[status as keyof typeof statusConfig[typeof type]] ||
                   { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: status };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    );
  };

  // Get activity icon
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'invoice_created':
        return <FileText className="h-4 w-4 text-blue-400" />;
      case 'invoice_sent':
        return <Mail className="h-4 w-4 text-green-400" />;
      case 'payment_received':
        return <DollarSign className="h-4 w-4 text-green-400" />;
      case 'customer_updated':
        return <User className="h-4 w-4 text-purple-400" />;
      case 'note_added':
        return <FileText className="h-4 w-4 text-yellow-400" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-gray-900 rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-800">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-full bg-blue-500 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {customer.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{customer.name}</h2>
              <div className="flex items-center space-x-4 mt-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-green-500 bg-green-500/10 text-green-400">
                  Active
                </span>
                <span className="text-sm text-gray-400">
                  Customer since {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'Unknown'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onEdit}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="px-6 py-4 bg-gray-800/50 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                <Plus className="h-4 w-4" />
                <span>Create Invoice</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
                <Mail className="h-4 w-4" />
                <span>Send Message</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors">
                <CreditCard className="h-4 w-4" />
                <span>Record Payment</span>
              </button>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-400">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4" />
                <span>Total Invoiced: {formatCurrency(totalInvoiced, 'USD')}</span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-green-400" />
                <span>Paid: {formatCurrency(totalPaid, 'USD')}</span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-4 w-4 text-red-400" />
                <span>Outstanding: {formatCurrency(outstandingAmount, 'USD')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2 bg-gray-800/30 border-b border-gray-700">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: User },
              { id: 'invoices', label: 'Invoices', icon: FileText },
              { id: 'payments', label: 'Payments', icon: CreditCard },
              { id: 'activity', label: 'Activity', icon: Clock }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Contact Information */}
                  <div className="bg-gray-800 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <User className="h-5 w-5 mr-2 text-blue-400" />
                        Contact Information
                      </h3>
                      <button
                        onClick={() => toggleSection('contact')}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        {expandedSections.has('contact') ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    
                    {expandedSections.has('contact') && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center space-x-3 p-3 bg-gray-700/50 rounded-lg">
                            <Mail className="h-5 w-5 text-blue-400" />
                            <div className="flex-1">
                              <p className="text-sm text-gray-400">Email</p>
                              <p className="text-white">{customer.email}</p>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => window.open(`mailto:${customer.email}`)}
                                className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-colors"
                                title="Send email"
                              >
                                <Mail className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => copyToClipboard(customer.email, 'email')}
                                className="p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-500/20 rounded transition-colors"
                                title="Copy email"
                              >
                                {copiedField === 'email' ? (
                                  <CheckCircle className="h-4 w-4 text-green-400" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>
                          

                          

                          

                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Addresses */}
                  <div className="bg-gray-800 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <MapPin className="h-5 w-5 mr-2 text-green-400" />
                        Addresses
                      </h3>
                      <button
                        onClick={() => toggleSection('addresses')}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        {expandedSections.has('addresses') ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    
                    {expandedSections.has('addresses') && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-6"
                      >
                        {/* Billing Address */}
                        <div>
                          <h4 className="text-md font-medium text-gray-300 mb-3 flex items-center">
                            <MapPin className="h-4 w-4 mr-2 text-blue-400" />
                            Address
                          </h4>
                          <div className="space-y-2 text-sm text-gray-300">
                            {customer.address && (
                              <p>{customer.address}</p>
                            )}
                          </div>
                        </div>

                      </motion.div>
                    )}
                  </div>

                  {/* Business Details */}
                  <div className="bg-gray-800 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <Building2 className="h-5 w-5 mr-2 text-purple-400" />
                        Business Details
                      </h3>
                      <button
                        onClick={() => toggleSection('business')}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        {expandedSections.has('business') ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    
                    {expandedSections.has('business') && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-1 md:grid-cols-1 gap-6"
                      >
                        <div className="text-center p-4 bg-gray-700/50 rounded-lg">
                          <CreditCard className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-400">Payment Terms</p>
                          <p className="text-lg font-semibold text-white">{customer.paymentTerms || 'Net 30'}</p>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Financial Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-gray-800 rounded-lg p-4 text-center">
                      <DollarSign className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Total Invoiced</p>
                      <p className="text-xl font-bold text-white">{formatCurrency(totalInvoiced, 'USD')}</p>
                    </div>
                    
                    <div className="bg-gray-800 rounded-lg p-4 text-center">
                      <TrendingUp className="h-8 w-8 text-green-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Total Paid</p>
                      <p className="text-xl font-bold text-white">{formatCurrency(totalPaid, 'USD')}</p>
                    </div>
                    
                    <div className="bg-gray-800 rounded-lg p-4 text-center">
                      <TrendingDown className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Outstanding</p>
                      <p className="text-xl font-bold text-white">{formatCurrency(outstandingAmount, 'USD')}</p>
                    </div>
                    
                    <div className="bg-gray-800 rounded-lg p-4 text-center">
                      <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Overdue</p>
                      <p className="text-xl font-bold text-white">{formatCurrency(overdueAmount, 'USD')}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Invoices Tab */}
              {activeTab === 'invoices' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Recent Invoices</h3>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                      <Plus className="h-4 w-4" />
                      <span>Create Invoice</span>
                    </button>
                  </div>
                  
                  <div className="bg-gray-800 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Invoice
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Issue Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Due Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {recentInvoices.map((invoice) => (
                          <tr key={invoice.id} className="hover:bg-gray-700/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-white">{invoice.invoiceNumber}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-white">{formatCurrency(invoice.amount, 'USD')}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(invoice.status, 'invoice')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                              {formatDate(invoice.issueDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                              {formatDate(invoice.dueDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <button className="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-blue-500/20 transition-colors">
                                  <FileText className="h-4 w-4" />
                                </button>
                                <button className="text-green-400 hover:text-green-300 p-1 rounded hover:bg-green-500/20 transition-colors">
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button className="text-purple-400 hover:text-purple-300 p-1 rounded hover:bg-purple-500/20 transition-colors">
                                  <Mail className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Payments Tab */}
              {activeTab === 'payments' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Payment History</h3>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                      <Plus className="h-4 w-4" />
                      <span>Record Payment</span>
                    </button>
                  </div>
                  
                  <div className="bg-gray-800 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Reference
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Method
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {paymentHistory.map((payment) => (
                          <tr key={payment.id} className="hover:bg-gray-700/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-white">{payment.reference}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-white">{formatCurrency(payment.amount, 'USD')}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-300 capitalize">{payment.method.replace('_', ' ')}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(payment.status, 'payment')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                              {formatDate(payment.paymentDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <button className="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-blue-500/20 transition-colors">
                                  <FileText className="h-4 w-4" />
                                </button>
                                <button className="text-green-400 hover:text-green-300 p-1 rounded hover:bg-green-500/20 transition-colors">
                                  <Edit className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Activity Tab */}
              {activeTab === 'activity' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-white">Activity Timeline</h3>
                  
                  <div className="space-y-4">
                    {activityTimeline.map((activity, index) => (
                      <div key={activity.id} className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                            {getActivityIcon(activity.type)}
                          </div>
                          {index < activityTimeline.length - 1 && (
                            <div className="w-0.5 h-8 bg-gray-600 mx-auto mt-2"></div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="bg-gray-800 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm text-white">{activity.description}</p>
                              <span className="text-xs text-gray-400">
                                {formatDate(activity.timestamp)}
                              </span>
                            </div>
                            
                            {activity.amount && (
                              <div className="flex items-center space-x-2">
                                <DollarSign className="h-4 w-4 text-green-400" />
                                <span className="text-sm text-gray-300">
                                  {formatCurrency(activity.amount, 'USD')}
                                </span>
                              </div>
                            )}
                            
                            {activity.status && (
                              <div className="mt-2">
                                {getStatusBadge(activity.status, 'invoice')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default CustomerDetail;
