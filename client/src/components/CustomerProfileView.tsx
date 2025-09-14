import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  User, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  DollarSign, 
  FileText, 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Edit, 
  MessageSquare, 
  Globe,
  Star,
  Activity,
  PieChart,
  BarChart3
} from 'lucide-react';
import { CustomerAttributes } from '../types/customer';

interface CustomerProfileViewProps {
  customer: CustomerAttributes;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (customer: CustomerAttributes) => void;
}

interface CustomerStats {
  totalPaid: number;
  totalDue: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  averageInvoiceAmount: number;
  lastPaymentDate?: string;
  lastInvoiceDate?: string;
}

interface RecentInvoice {
  id: number;
  invoiceNumber: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  dueDate: string;
  createdAt: string;
}

const CustomerProfileView: React.FC<CustomerProfileViewProps> = ({
  customer,
  isOpen,
  onClose,
  onEdit
}) => {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoice[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - in real app, this would come from API
  useEffect(() => {
    if (isOpen && customer) {
      setLoading(true);
      
      // Simulate API call
      setTimeout(() => {
        setStats({
          totalPaid: 125000,
          totalDue: 15000,
          totalInvoices: 24,
          paidInvoices: 20,
          pendingInvoices: 3,
          overdueInvoices: 1,
          averageInvoiceAmount: 5833,
          lastPaymentDate: '2024-01-15',
          lastInvoiceDate: '2024-01-20'
        });

        setRecentInvoices([
          {
            id: 1,
            invoiceNumber: 'INV-001',
            amount: 5000,
            status: 'paid',
            dueDate: '2024-01-10',
            createdAt: '2024-01-01'
          },
          {
            id: 2,
            invoiceNumber: 'INV-002',
            amount: 7500,
            status: 'sent',
            dueDate: '2024-02-15',
            createdAt: '2024-01-15'
          },
          {
            id: 3,
            invoiceNumber: 'INV-003',
            amount: 3200,
            status: 'overdue',
            dueDate: '2024-01-05',
            createdAt: '2023-12-20'
          }
        ]);

        setLoading(false);
      }, 500);
    }
  }, [isOpen, customer]);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'text-green-400 bg-green-500/20';
      case 'sent':
        return 'text-info bg-info';
      case 'overdue':
        return 'text-red-400 bg-red-500/20';
      case 'draft':
        return 'text-muted-foreground bg-muted';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4" />;
      case 'sent':
        return <Clock className="w-4 h-4" />;
      case 'overdue':
        return <AlertCircle className="w-4 h-4" />;
      case 'draft':
        return <FileText className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  if (!isOpen || !customer) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0, 0, 0, 0.8)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3 }}
          className="bg-card rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-700 to-gray-600 px-6 py-4 border-b border-gray-600">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center">
                  <span className="text-foreground font-bold text-lg">
                    {(customer.name || '?').charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">{customer.name}</h2>
                  <p className="text-muted-foreground">{customer.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {onEdit && (
                  <button
                    onClick={() => onEdit(customer)}
                    className="p-2 rounded-lg bg-muted hover:bg-bg-hover text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg bg-muted hover:bg-bg-hover text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
            <div className="p-4 space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-lime-400"></div>
                </div>
              ) : (
                <>
                  {/* Financial Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-success border border-success rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-success" />
                        <span className="text-sm font-medium text-success">Total Paid</span>
                      </div>
                      <p className="text-3xl font-bold text-foreground">
                        {formatCurrency(stats?.totalPaid || 0)}
                      </p>
                    </div>
                    
                    <div className="bg-info border border-info rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Clock className="w-5 h-5 text-info" />
                        <span className="text-sm font-medium text-info">Total Due</span>
                      </div>
                      <p className="text-3xl font-bold text-foreground">
                        {formatCurrency(stats?.totalDue || 0)}
                      </p>
                    </div>
                    
                    <div className="bg-warning border border-warning rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <FileText className="w-5 h-5 text-warning" />
                        <span className="text-sm font-medium text-warning">Total Invoices</span>
                      </div>
                      <p className="text-3xl font-bold text-foreground">
                        {stats?.totalInvoices || 0}
                      </p>
                    </div>
                  </div>

                  {/* Invoice Status Breakdown */}
                  <div className="bg-secondary rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
                      <PieChart className="w-5 h-5 text-lime-400" />
                      <span>Invoice Status</span>
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-400">{stats?.paidInvoices || 0}</div>
                        <div className="text-sm text-muted-foreground">Paid</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-400">{stats?.pendingInvoices || 0}</div>
                        <div className="text-sm text-muted-foreground">Pending</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-400">{stats?.overdueInvoices || 0}</div>
                        <div className="text-sm text-muted-foreground">Overdue</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-lime-400">
                          {formatCurrency(stats?.averageInvoiceAmount || 0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Avg Amount</div>
                      </div>
                    </div>
                  </div>

                  {/* Customer Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Contact Information */}
                    <div className="bg-secondary rounded-xl p-4">
                      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
                        <User className="w-5 h-5 text-lime-400" />
                        <span>Contact Information</span>
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span className="text-gray-300">{customer.email}</span>
                        </div>
                        {customer.phone && (
                          <div className="flex items-center space-x-3">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span className="text-gray-300">{customer.phone}</span>
                          </div>
                        )}
                        {customer.address && (
                          <div className="flex items-center space-x-3">
                            <Building2 className="w-4 h-4 text-muted-foreground" />
                            <span className="text-gray-300">{customer.address}</span>
                          </div>
                        )}
                        {customer.address && (
                          <div className="flex items-center space-x-3">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <div className="text-gray-300">
                              <div>{customer.address}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment Information */}
                    <div className="bg-secondary rounded-xl p-4">
                      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
                        <CreditCard className="w-5 h-5 text-lime-400" />
                        <span>Payment Information</span>
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Payment Terms:</span>
                          <span className="text-foreground">{customer.paymentTerms || 'Net 30'} days</span>
                        </div>
                        {stats?.lastPaymentDate && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Last Payment:</span>
                            <span className="text-foreground">{formatDate(stats.lastPaymentDate)}</span>
                          </div>
                        )}
                        {stats?.lastInvoiceDate && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Last Invoice:</span>
                            <span className="text-foreground">{formatDate(stats.lastInvoiceDate)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Customer Since:</span>
                          <span className="text-foreground">
                            {customer.createdAt ? formatDate(customer.createdAt.toISOString()) : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Invoices */}
                  <div className="bg-secondary rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
                      <BarChart3 className="w-5 h-5 text-lime-400" />
                      <span>Recent Invoices</span>
                    </h3>
                    <div className="space-y-3">
                      {recentInvoices.map((invoice) => (
                        <div key={invoice.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div className="flex items-center space-x-3">
                            {getStatusIcon(invoice.status)}
                            <div>
                              <div className="text-foreground font-medium">{invoice.invoiceNumber}</div>
                              <div className="text-sm text-muted-foreground">Due: {formatDate(invoice.dueDate)}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-foreground font-medium">{formatCurrency(invoice.amount)}</div>
                            <div className={`text-xs px-2 py-1 rounded-full ${getStatusColor(invoice.status)}`}>
                              {invoice.status}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CustomerProfileView;
