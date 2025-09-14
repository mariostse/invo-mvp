import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Edit,
  Send,
  CheckCircle,
  Download,
  Printer,
  Share2,
  Calendar,
  DollarSign,
  User,
  FileText,
  Clock,
  AlertCircle,
  Check,
  X,
  Mail,
  Phone,
  MapPin,
  Building,
  CreditCard,
  Settings,
  Trash2
} from 'lucide-react';
import Layout from '../components/NewLayout';
import Logo from '../components/Logo';
import PaymentModal from '../components/PaymentModal';
import StatusBadge from '../components/StatusBadge';
import { useCurrency } from '../contexts/CurrencyContext';
import { useStripeConnect } from '../hooks/useStripeConnect';
import ConnectedPaymentForm from '../components/connect/ConnectedPaymentForm';
import PaymentMethodSelector from '../components/connect/PaymentMethodSelector';
import { Modal } from '../common/components/ui/Modal';
import { ConfirmationModal } from '../common/components/ui/ConfirmationModal';
import { shareInvoicePDF } from '../common/utils/shareInvoice';

const InvoiceDetail = () => {
  const { formatCurrency } = useCurrency();
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showConnectPaymentModal, setShowConnectPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [showSendConfirmModal, setShowSendConfirmModal] = useState(false);
  const [showPaidConfirmModal, setShowPaidConfirmModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Stripe Connect integration
  const { canAcceptPayments, isSetupComplete } = useStripeConnect();

  useEffect(() => {
    fetchInvoice();
    loadPDFPreview();
  }, [id]);

  // Cleanup PDF URL on unmount
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      
      // Use the centralized API utility for better error handling
      // Note: Using non-auth API since server has auth disabled for invoices
      const { api } = await import('../common/utils/api');
      const data = await api.get(`/invoices/${id}`);
      
      setInvoice(data.data);
      setError(null); // Clear any previous errors
    } catch (error) {
      console.error('Error fetching invoice:', error);
      setError('Failed to load invoice: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPDFPreview = async () => {
    try {
      setPdfLoading(true);
      
      // For PDF downloads, we need to use fetch directly to handle blob response
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const token = localStorage.getItem('authToken');
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      
      const response = await fetch(`${base}/invoices/${id}/pdf`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const pdfBlob = await response.blob();
        const pdfUrl = URL.createObjectURL(pdfBlob);
        setPdfUrl(pdfUrl);
      } else {
        console.error('Failed to load PDF preview:', response.status);
      }
    } catch (error) {
      console.error('Error loading PDF preview:', error);
    } finally {
      setPdfLoading(false);
    }
  };

  const updateInvoiceStatus = async (newStatus) => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem('authToken');
      
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      const url = `${base}/invoices/${id}`;
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        setInvoice(prev => ({ ...prev, status: newStatus }));
        // Show success message
        alert(`Invoice status updated to ${newStatus}`);
      } else {
        throw new Error(`Failed to update invoice status to ${newStatus}`);
      }
    } catch (error) {
      console.error('Error updating invoice status:', error);
      alert(`Failed to update invoice status: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const sendInvoice = () => {
    setShowSendConfirmModal(true);
  };

  const handleSendConfirm = async () => {
    setShowSendConfirmModal(false);
    
    try {
      setActionLoading(true);
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const base = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      const url = `${base}/invoices/${id}/pdf`;

      const resp = await fetch(url);
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Failed to get invoice PDF (${resp.status}): ${txt.substring(0, 120)}...`);
      }
      const pdfBlob = await resp.blob();

      await shareInvoicePDF(
        pdfBlob,
        invoice?.customer?.email,
        invoice?.invoiceNumber || String(id),
        {
          customerName: invoice?.customer?.name,
          companyName: invoice?.user?.companyProfile?.name,
          userFullName: [invoice?.user?.firstName, invoice?.user?.lastName].filter(Boolean).join(' ')
        }
      );
      // Optionally mark as Sent locally
      setInvoice(prev => ({ ...prev, status: 'Sent' }));
      alert('Share dialog opened. Complete sending from your email/share app.');
    } catch (error) {
      console.error('Error sharing invoice:', error);
      alert(`Unable to open share dialog. ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const markAsPaid = () => {
    setShowPaidConfirmModal(true);
  };

  const handlePaidConfirm = async () => {
    setShowPaidConfirmModal(false);
    await updateInvoiceStatus('Paid');
  };

  const handleDeleteConfirm = async () => {
    try {
      setActionLoading(true);
      const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const token = localStorage.getItem('authToken');
      
      const response = await fetch(`${API_BASE}/api/invoices/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setShowDeleteConfirmModal(false);
        navigate('/invoices');
      } else {
        console.error('Failed to delete invoice:', response.status);
        alert('Failed to delete invoice. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Failed to delete invoice. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const canDeleteInvoice = () => {
    return invoice?.status === 'Draft';
  };

  const canEditInvoice = () => {
    return invoice?.status !== 'Paid';
  };





  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };



  const getStatusTimeline = () => {
    const timeline = [
      {
        status: 'Draft',
        description: 'Invoice created',
        date: invoice?.createdAt,
        completed: true,
        icon: <FileText className="h-4 w-4 text-yellow-400" />
      },
      {
        status: 'Sent',
        description: 'Invoice shared via email app',
        date: invoice?.updatedAt,
        completed: invoice?.status !== 'Draft',
        icon: <Share2 className="h-4 w-4 text-blue-400" />
      },
      {
        status: 'Paid',
        description: 'Payment received',
        date: null,
        completed: invoice?.status === 'Paid',
        icon: <CheckCircle className="h-4 w-4 text-green-400" />
      }
    ];

    return timeline;
  };

  const getActivityLog = () => {
    const activities = [
      {
        action: 'Invoice created',
        timestamp: invoice?.createdAt,
        user: 'You',
        details: 'Invoice drafted and saved'
      }
    ];

    if (invoice?.status === 'Sent') {
      activities.push({
        action: 'Invoice sent',
        timestamp: invoice?.updatedAt,
        user: 'You',
        details: 'Invoice sent to customer'
      });
    }

    if (invoice?.status === 'Paid') {
      activities.push({
        action: 'Payment received',
        timestamp: invoice?.updatedAt,
        user: 'You',
        details: 'Invoice marked as paid'
      });
    }

    return activities;
  };

  const canSendInvoice = () => {
    return invoice?.status === 'Draft';
  };

  const canMarkAsPaid = () => {
    return invoice?.status === 'Sent' || invoice?.status === 'Overdue';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500 mx-auto mb-4"></div>
          <p className="text-foreground">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <X className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">Error loading invoice</h3>
          <p className="text-muted-foreground mb-4">{error || 'Invoice not found'}</p>
          <button
            onClick={() => navigate('/invoices')}
            className="btn btn-primary"
          >
            Back to Invoices
          </button>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <div className="p-8">
        {/* Header */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/invoices')}
                className="p-2 text-gray-400 hover:text-gray-300 rounded-md hover:bg-gray-700"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <Logo size={40} />
              <div>
                <h1 className="text-3xl font-bold text-foreground">{invoice.invoiceNumber}</h1>
                <p className="mt-2 text-muted-foreground">Invoice Details</p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              {canSendInvoice() && (
                <button
                  onClick={sendInvoice}
                  disabled={actionLoading}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Invoice</span>
                </button>
              )}
              
              {canMarkAsPaid() && (
                <div className="flex space-x-2">
                  {canAcceptPayments ? (
                    <button
                      onClick={() => setShowConnectPaymentModal(true)}
                      disabled={actionLoading}
                      className="btn btn-primary flex items-center space-x-2"
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Collect Payment</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/settings/payments')}
                      disabled={actionLoading}
                      className="btn btn-outline flex items-center space-x-2"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Enable Payments</span>
                    </button>
                  )}
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    disabled={actionLoading}
                    className="btn btn-outline flex items-center space-x-2"
                  >
                    <DollarSign className="h-4 w-4" />
                    <span>Record Manual</span>
                  </button>
                </div>
              )}
              
              {canEditInvoice() && (
                <Link
                  to={`/invoices/${id}/edit`}
                  className="btn btn-outline flex items-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </Link>
              )}
              
              <button className="btn btn-outline flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
              
              <button className="btn btn-outline flex items-center space-x-2">
                <Printer className="h-4 w-4" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Left Side */}
          <motion.div 
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            
            {/* Invoice Header */}
            <div className="card-modern p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <StatusBadge status={invoice.status} size="large" />
                  <span className="text-sm text-muted-foreground">Due {formatDate(invoice.dueDate)}</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-foreground">{formatCurrency(invoice.total)}</div>
                  <div className="text-sm text-muted-foreground">Total Amount</div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Bill To</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-foreground">{invoice.customer?.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-muted-foreground">{invoice.customer?.email}</span>
                    </div>
                    {invoice.customer?.address && (
                      <div className="flex items-start space-x-2">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <span className="text-muted-foreground">{invoice.customer.address}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Invoice Details</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-yellow-400" />
                      <span className="text-muted-foreground">Invoice #{invoice.invoiceNumber}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-muted-foreground">Created {formatDate(invoice.createdAt)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-muted-foreground">Due {formatDate(invoice.dueDate)}</span>
                    </div>
                    {invoice.customer?.paymentTerms && (
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-muted-foreground">{invoice.customer.paymentTerms}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Line Items</h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Qty</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Rate</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Tax</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {invoice.lineItems?.map((item, index) => (
                      <tr key={item.id || index}>
                        <td className="px-4 py-3 text-sm text-foreground">{item.description}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground text-right">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground text-right">{formatCurrency(item.rate)}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground text-right">
                          {item.tax ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-900 text-green-300">
                              <Check className="h-3 w-3 mr-1" />
                              Yes
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-700 text-gray-300">
                              <X className="h-3 w-3 mr-1" />
                              No
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-foreground text-right">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Totals */}
              <div className="mt-6 pt-6 border-t border-gray-700">
                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax:</span>
                      <span className="font-medium">{formatCurrency(invoice.tax)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-semibold border-t border-gray-700 pt-2">
                      <span>Total:</span>
                      <span className="text-lime-500">{formatCurrency(invoice.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="card-modern p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">Notes</h3>
                <p className="text-muted-foreground">{invoice.notes}</p>
              </div>
            )}

            {/* PDF Preview */}
            <motion.div 
              className="card-modern p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
                <FileText className="h-5 w-5 text-yellow-400" />
                <span>Invoice Preview</span>
                <span className="text-sm text-muted-foreground font-normal">(What customer will receive)</span>
              </h3>
              
              {pdfLoading ? (
                <div className="flex items-center justify-center h-96 bg-gray-800/50 rounded-lg">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500 mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading PDF preview...</p>
                  </div>
                </div>
              ) : pdfUrl ? (
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="bg-white rounded-lg overflow-hidden shadow-lg">
                    <iframe
                      src={pdfUrl}
                      className="w-full h-96"
                      title="Invoice PDF Preview"
                      style={{ border: 'none' }}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      This is exactly what your customer will receive via email.
                    </p>
                    <div className="flex items-center space-x-2">
                      <a
                        href={pdfUrl}
                        download={`Invoice-${invoice.invoiceNumber}.pdf`}
                        className="btn btn-outline btn-sm flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </a>
                      <button
                        onClick={() => window.open(pdfUrl, '_blank')}
                        className="btn btn-primary btn-sm flex items-center space-x-2"
                      >
                        <FileText className="h-4 w-4" />
                        <span>View Full Size</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-96 bg-gray-800/50 rounded-lg">
                  <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">PDF preview unavailable</p>
                    <p className="text-sm text-gray-400">Unable to generate invoice preview</p>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Payment History */}
            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Payment History</h3>
              {invoice.payments && invoice.payments.length > 0 ? (
                <div className="space-y-3">
                  {invoice.payments.map((payment, index) => (
                    <div key={payment.id || index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          payment.status === 'completed' ? 'bg-green-500' :
                          payment.status === 'pending' ? 'bg-yellow-500' :
                          payment.status === 'failed' ? 'bg-red-500' :
                          'bg-gray-500'
                        }`}></div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {payment.paymentMethod === 'stripe' ? 'Credit Card' : 
                             payment.paymentMethod === 'bank_transfer' ? 'Bank Transfer' :
                             payment.paymentMethod === 'check' ? 'Check' :
                             payment.paymentMethod === 'cash' ? 'Cash' : 'Manual Entry'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {payment.reference && `Ref: ${payment.reference}`}
                            {payment.notes && payment.reference && ' • '}
                            {payment.notes}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                          {formatCurrency(payment.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(payment.paymentDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">No payments recorded yet</p>
              )}
            </div>
          </motion.div>

          {/* Right Sidebar */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            
            {/* Status Timeline */}
            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Status Timeline</h3>
              <div className="space-y-4">
                {getStatusTimeline().map((step, index) => (
                  <div key={step.status} className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      step.completed 
                        ? 'bg-blue-900 text-blue-300' 
                        : 'bg-gray-700 text-gray-400'
                    }`}>
                      {step.completed ? step.icon : <Clock className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${
                        step.completed ? 'text-foreground' : 'text-muted-foreground'
                      }`}>
                        {step.status}
                      </p>
                      <p className={`text-sm ${
                        step.completed ? 'text-foreground' : 'text-muted-foreground'
                      }`}>
                        {step.description}
                      </p>
                      {step.date && (
                        <p className="text-xs text-gray-400 mt-1">
                          {formatDate(step.date)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Log */}
            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Activity Log</h3>
              <div className="space-y-4">
                {getActivityLog().map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">{activity.details}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(activity.timestamp)} by {activity.user}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full px-4 py-2 bg-[#96ff01] text-[#0B1220] rounded-[20px] hover:bg-[#7ddc00] flex items-center justify-center space-x-2 transition-all duration-200 hover:transform hover:translate-y-[-2px] hover:scale-[1.02] hover:shadow-lg">
                  <Share2 className="h-4 w-4" />
                  <span>Share Invoice</span>
                </button>
                <button className="w-full btn btn-outline flex items-center justify-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>Send Reminder</span>
                </button>
                <button className="w-full btn btn-outline flex items-center justify-center space-x-2">
                  <Building className="h-4 w-4" />
                  <span>View Customer</span>
                </button>
                {canDeleteInvoice() && (
                  <button 
                    onClick={() => setShowDeleteConfirmModal(true)}
                    className="w-full btn btn-destructive flex items-center justify-center space-x-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Invoice</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Connect Payment Modal */}
      <Modal
        isOpen={showConnectPaymentModal}
        onClose={() => setShowConnectPaymentModal(false)}
        title="Collect Payment"
        size="lg"
      >
        <PaymentMethodSelector
          invoice={invoice}
          customer={invoice?.customer}
          onPaymentSuccess={(payment) => {
            // Refresh invoice data to show updated status
            fetchInvoice();
            setShowConnectPaymentModal(false);
          }}
          onPaymentError={(error) => {
            console.error('Payment error:', error);
            // Error is handled within the payment components
          }}
        />
      </Modal>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        invoice={invoice}
        customer={invoice?.customer}
        onPaymentSuccess={(payment) => {
          // Refresh invoice data to show updated status
          fetchInvoice();
          setShowPaymentModal(false);
        }}
      />

      {/* Send Invoice Confirmation Modal */}
      <ConfirmationModal
        isOpen={showSendConfirmModal}
        onClose={() => setShowSendConfirmModal(false)}
        onConfirm={handleSendConfirm}
        title="Share Invoice"
        message="Open your native email/share dialog with the invoice PDF attached?"
        confirmText="Open Share Dialog"
        cancelText="Cancel"
        type="success"
        loading={actionLoading}
      />

      {/* Mark as Paid Confirmation Modal */}
      <ConfirmationModal
        isOpen={showPaidConfirmModal}
        onClose={() => setShowPaidConfirmModal(false)}
        onConfirm={handlePaidConfirm}
        title="Mark as Paid"
        message="Are you sure you want to mark this invoice as paid? This action will update the invoice status."
        confirmText="Mark as Paid"
        cancelText="Cancel"
        type="success"
        loading={actionLoading}
      />

      {/* Delete Invoice Confirmation Modal */}
      {showDeleteConfirmModal && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirmModal(false)}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-md bg-gray-800 rounded-xl shadow-2xl border border-gray-700 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white">Delete Invoice</h3>
                <button
                  onClick={() => setShowDeleteConfirmModal(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Customer Info */}
                <div className="flex items-center space-x-3 mb-4">
                  <div className="flex-shrink-0 h-12 w-12 rounded-full flex items-center justify-center">
                    <Trash2 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-300 text-sm">
                      Customer: <span className="text-white font-medium">{invoice?.customer?.name || 'N/A'}</span>
                    </p>
                  </div>
                </div>

                {/* Warning Box */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-yellow-200 font-medium text-sm mb-1">
                        This action cannot be undone
                      </p>
                      <p className="text-yellow-300 text-sm">
                        The invoice and all associated line items will be permanently deleted.
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-gray-300 leading-relaxed">
                  Are you sure you want to delete this draft invoice? This action cannot be undone.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 p-6 pt-0">
                <button
                  onClick={() => setShowDeleteConfirmModal(false)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 
                           focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 
                           focus:ring-offset-gray-800 rounded-lg transition-all duration-200 
                           disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                
                <button
                  onClick={handleDeleteConfirm}
                  disabled={actionLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 
                           focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 
                           focus:ring-offset-gray-800 rounded-lg transition-all duration-200
                           disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {actionLoading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  <Trash2 className="h-4 w-4" />
                  <span>{actionLoading ? 'Deleting...' : 'Delete'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default InvoiceDetail;
