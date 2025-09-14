import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, 
  CheckCircle, 
  Send, 
  Search,
  Calendar,
  MoreVertical,
  Download,
  X
} from 'lucide-react';
import Layout from '../components/NewLayout';
import PageHeader from '../components/PageHeader';
import { SkeletonDashboardCard } from '../components/Skeleton';
import { useCurrency } from '../contexts/CurrencyContext';
import StandardDropdown from '../components/common/StandardDropdown';
import { formatDate } from '../common/utils/dateUtils';

const Payments = () => {
  const { formatCurrency } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dueDateFilter, setDueDateFilter] = useState('');
  const [overdueSortBy, setOverdueSortBy] = useState('dueDate-ASC'); // New sorting state
  const [overdueInvoices, setOverdueInvoices] = useState([]);
  const [recentlyPaidInvoices, setRecentlyPaidInvoices] = useState([]);
  const [sendingReminders, setSendingReminders] = useState({});
  const [paymentStats, setPaymentStats] = useState({
    totalReceived: 45200,
    pendingPayments: 12800,
    overdueAmount: 5800,
    dueThisWeek: 8500
  });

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

  // Clear all filters
  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setDueDateFilter('');
  };

  // Fetch overdue invoices
  const fetchOverdueInvoices = async () => {
    try {
      const [sortField, sortOrder] = overdueSortBy.split('-');
      const response = await fetch(`/api/invoices?overdue=true&sortBy=${sortField}&sortOrder=${sortOrder}&limit=50`);
      if (response.ok) {
        const data = await response.json();
        setOverdueInvoices(data.data?.invoices || []);
      } else {
        console.error('Failed to fetch overdue invoices');
        setOverdueInvoices([]);
      }
    } catch (error) {
      console.error('Error fetching overdue invoices:', error);
      setOverdueInvoices([]);
    }
  };

  // Fetch recently paid invoices
  const fetchRecentlyPaidInvoices = async () => {
    try {
      const response = await fetch('/api/invoices?status=Paid&sortBy=updatedAt&sortOrder=DESC&limit=3');
      if (response.ok) {
        const data = await response.json();
        setRecentlyPaidInvoices(data.data?.invoices || []);
      } else {
        console.error('Failed to fetch recently paid invoices');
        setRecentlyPaidInvoices([]);
      }
    } catch (error) {
      console.error('Error fetching recently paid invoices:', error);
      setRecentlyPaidInvoices([]);
    }
  };

  // Send reminder for a specific invoice
  const sendReminder = async (invoiceId) => {
    setSendingReminders(prev => ({ ...prev, [invoiceId]: true }));
    try {
      const response = await fetch(`/api/invoices/${invoiceId}/remind`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Show success message or update UI
        console.log('Reminder sent successfully');
      } else {
        throw new Error('Failed to send reminder');
      }
    } catch (error) {
      console.error('Error sending reminder:', error);
      alert('Failed to send reminder. Please try again.');
    } finally {
      setSendingReminders(prev => ({ ...prev, [invoiceId]: false }));
    }
  };

  // Format date helper
  const formatDateForDisplay = (dateString) => {
    return formatDate(dateString, 'display');
  };

  // Calculate days overdue
  const getDaysOverdue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = today - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  useEffect(() => {
    console.log('Payments component mounted');
    setLoading(false);
    fetchOverdueInvoices();
    fetchRecentlyPaidInvoices();
  }, [overdueSortBy]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-background animate-fade-in">
          <div className="container mx-auto px-4 py-8">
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
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <motion.div
          key="payments-content"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-6"
        >
            {/* Header */}
            <PageHeader
              title="Payments"
              subtitle="Track payments and manage invoice reminders"
            >
            <div className="flex items-center space-x-3">
              <button
                onClick={() => handleExport('payments')}
                className="btn btn-outline btn-sm flex items-center space-x-2 focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
                style={{ outline: 'none', boxShadow: 'none' }}
              >
                <Download className="h-4 w-4" />
                <span>Export Payments</span>
              </button>
          <button
                onClick={() => {}}
                className="btn btn-primary btn-sm flex items-center space-x-2"
          >
            <Send className="h-4 w-4" />
            <span>Send Reminders</span>
          </button>
            </div>
        </PageHeader>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Total Received</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(paymentStats.totalReceived)}</p>
              <p className="text-xs text-primary flex items-center mt-1">
                <CheckCircle size={12} className="mr-1" />
                +12%
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Pending Payments</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(paymentStats.pendingPayments)}</p>
              <p className="text-xs text-warning flex items-center mt-1">
                <Clock size={12} className="mr-1" />
                8 invoices
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Overdue Amount</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(paymentStats.overdueAmount)}</p>
              <p className="text-xs text-destructive flex items-center mt-1">
                  <CheckCircle size={12} className="mr-1" />
                3 invoices
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.25 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-sm text-white">Due This Week</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical size={14} />
              </button>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(paymentStats.dueThisWeek)}</p>
              <p className="text-xs text-warning flex items-center mt-1">
                <Calendar size={12} className="mr-1" />
                5 invoices
              </p>
            </div>
          </motion.div>
        </div>

        {/* Filters and Search */}
        <motion.div 
          className="bg-card border border-border rounded-xl p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute h-4 w-4 text-muted-foreground" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search payments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                  className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                style={{ paddingLeft: '52px', backgroundColor: '#4A5568' }}
              />
            </div>

            {/* Status Filter */}
            <div>
                <StandardDropdown
                  options={[
                    { value: '', label: 'All Statuses' },
                    { value: 'Completed', label: 'Completed' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Failed', label: 'Failed' }
                  ]}
                value={statusFilter}
                  onChange={setStatusFilter}
                />
            </div>

            {/* Due Date Filter */}
            <div>
                <StandardDropdown
                  options={[
                    { value: '', label: 'All Due Dates' },
                    { value: 'overdue', label: 'Overdue' },
                    { value: 'due_this_week', label: 'Due This Week' },
                    { value: 'due_next_week', label: 'Due Next Week' }
                  ]}
                value={dueDateFilter}
                  onChange={setDueDateFilter}
                />
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-end text-sm text-muted-foreground">
                <span>0 payments</span>
              </div>
            </div>

            {/* Clear Filters Button */}
            {(search || statusFilter || dueDateFilter) && (
              <div className="mt-4 flex justify-end">
                          <button
                  onClick={clearFilters}
                  className="btn btn-ghost btn-sm flex items-center space-x-2"
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                    </button>
          </div>
          )}
        </motion.div>

        {/* Overdue Invoices Table */}
        <motion.div 
          className="bg-card border border-border rounded-xl p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-warning" />
              <h3 className="text-lg font-semibold text-white">Overdue Invoices</h3>
            </div>
            <div className="flex items-center space-x-2">
              <StandardDropdown
                options={[
                  { value: 'dueDate-ASC', label: 'Due Date (Oldest First)' },
                  { value: 'dueDate-DESC', label: 'Due Date (Newest First)' },
                  { value: 'total-ASC', label: 'Amount (Low to High)' },
                  { value: 'total-DESC', label: 'Amount (High to Low)' },
                  { value: 'invoiceNumber-ASC', label: 'Invoice # (A-Z)' },
                  { value: 'invoiceNumber-DESC', label: 'Invoice # (Z-A)' }
                ]}
                value={overdueSortBy}
                onChange={setOverdueSortBy}
              />
            </div>
          </div>

          {overdueInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Invoice #</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Due Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Days Overdue</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
                <tbody>
                  {overdueInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-border hover:bg-bg-hover transition-colors">
                      <td className="py-3 px-4 text-sm text-foreground font-medium">#{invoice.invoiceNumber}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{invoice.customer?.name || 'N/A'}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{formatDateForDisplay(invoice.dueDate)}</td>
                      <td className="py-3 px-4 text-sm text-warning font-medium">
                        {getDaysOverdue(invoice.dueDate)} days
                      </td>
                      <td className="py-3 px-4 text-sm text-[#96ff01] font-medium">
                        {formatCurrency(invoice.total)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                          <button
                          onClick={() => sendReminder(invoice.id)}
                          disabled={sendingReminders[invoice.id]}
                          className="btn btn-primary btn-sm flex items-center space-x-2 disabled:opacity-50"
                        >
                          {sendingReminders[invoice.id] ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              <span>Sending...</span>
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              <span>Send Reminder</span>
                            </>
                          )}
                          </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No overdue invoices found</p>
            </div>
          )}
        </motion.div>

        {/* Recently Paid Invoices Table */}
        <motion.div 
          className="bg-card border border-border rounded-xl p-6 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-white">Recently Paid Invoices</h3>
            </div>
          </div>

          {recentlyPaidInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Invoice #</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Paid Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
                <tbody>
                  {recentlyPaidInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-border hover:bg-bg-hover transition-colors">
                      <td className="py-3 px-4 text-sm text-foreground font-medium">#{invoice.invoiceNumber}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{invoice.customer?.name || 'N/A'}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{formatDateForDisplay(invoice.updatedAt)}</td>
                      <td className="py-3 px-4 text-sm text-[#96ff01] font-medium">
                        {formatCurrency(invoice.total)}
                    </td>
                      <td className="py-3 px-4 text-sm">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary">
                          Paid
                        </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recently paid invoices found</p>
            </div>
          )}
        </motion.div>

        </motion.div>
        </AnimatePresence>
    </Layout>
  );
};

export default Payments;