import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CreditCard, DollarSign, Calendar, FileText, AlertCircle, CheckCircle } from 'lucide-react';

const PaymentModal = ({ 
  isOpen, 
  onClose, 
  invoice, 
  customer, 
  onPaymentSuccess 
}) => {
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [outstandingBalance, setOutstandingBalance] = useState(0);

  useEffect(() => {
    if (invoice && isOpen) {
      // Calculate outstanding balance
      const totalPaid = invoice.payments?.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0) || 0;
      const balance = parseFloat(invoice.total) - totalPaid;
      setOutstandingBalance(balance);
      setAmount(balance.toFixed(2));
    }
  }, [invoice, isOpen]);

  const handleManualPayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          invoiceId: invoice.id,
          customerId: customer.id,
          amount: parseFloat(amount),
          paymentDate,
          paymentMethod,
          notes,
          reference
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to record payment');
      }

      const payment = await response.json();
      setSuccess('Payment recorded successfully!');
      
      // Close modal after delay
      setTimeout(() => {
        onPaymentSuccess(payment);
        onClose();
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStripeCheckout = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/payments/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          invoiceId: invoice.id,
          successUrl: `${window.location.origin}/invoices/${invoice.id}?payment=success`,
          cancelUrl: `${window.location.origin}/invoices/${invoice.id}?payment=cancelled`
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const { sessionUrl } = await response.json();
      
      // Redirect to Stripe Checkout
      window.location.href = sessionUrl;

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!amount || parseFloat(amount) <= 0) return false;
    if (parseFloat(amount) > outstandingBalance) return false;
    if (!paymentDate) return false;
    return true;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div 
            className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Record Payment</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Invoice Summary */}
        <div className="p-6 border-b bg-gray-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Invoice #{invoice?.invoiceNumber}</span>
            <span className="text-sm font-medium text-gray-900">
              ${parseFloat(invoice?.total || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Outstanding Balance</span>
            <span className="text-lg font-bold text-blue-600">
              ${outstandingBalance.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Payment Method Tabs */}
        <div className="p-6">
          <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setPaymentMethod('stripe')}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                paymentMethod === 'stripe'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CreditCard size={16} className="inline mr-2" />
              Stripe Checkout
            </button>
            <button
              onClick={() => setPaymentMethod('manual')}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                paymentMethod === 'manual'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <DollarSign size={16} className="inline mr-2" />
              Manual Entry
            </button>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
              <AlertCircle size={16} className="text-red-500 mr-2" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center">
              <CheckCircle size={16} className="text-green-500 mr-2" />
              <span className="text-green-700 text-sm">{success}</span>
            </div>
          )}

          {/* Stripe Checkout */}
          {paymentMethod === 'stripe' && (
            <div className="space-y-4">
              <div className="text-center">
                <CreditCard size={48} className="mx-auto text-blue-500 mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Secure Online Payment
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  Pay securely with your credit card. You'll be redirected to Stripe's secure checkout.
                </p>
                <div className="bg-lime-50 border border-lime-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Amount to pay:</span>
                    <span className="font-semibold text-blue-900">
                      ${outstandingBalance.toFixed(2)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleStripeCheckout}
                  disabled={loading || outstandingBalance <= 0}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Creating checkout...' : 'Proceed to Payment'}
                </button>
              </div>
            </div>
          )}

          {/* Manual Payment Form */}
          {paymentMethod === 'manual' && (
            <form onSubmit={handleManualPayment} className="space-y-4">
              <div>
                <label className="form-label form-label-light">
                  Payment Amount
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="form-field form-field-dark"
                    placeholder="0.00"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Maximum: ${outstandingBalance.toFixed(2)}
                </p>
              </div>

              <div>
                <label className="form-label form-label-light">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="form-field form-field-light"
                >
                  <option value="manual">Manual Entry</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="check">Check</option>
                  <option value="cash">Cash</option>
                </select>
              </div>

              <div>
                <label className="form-label form-label-light">
                  Payment Date
                </label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="form-field form-field-light"
                  required
                />
              </div>

              <div>
                <label className="form-label form-label-light">
                  Reference/Check Number
                </label>
                                  <input
                    type="text"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="form-field form-field-light"
                    placeholder="Optional"
                  />
              </div>

              <div>
                <label className="form-label form-label-light">
                  Notes
                </label>
                                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="form-field form-field-light"
                    placeholder="Additional payment details..."
                  />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!validateForm() || loading}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PaymentModal;
