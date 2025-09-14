import React, { useState } from 'react';
import { motion } from 'motion/react';
import { DollarSign, Calendar, FileText, Loader2 } from 'lucide-react';
import { api } from '../../common/utils/api';

interface ManualPaymentFormProps {
  invoice: {
    id: number;
    totalAmount: number;
    currency: string;
    invoiceNumber: string;
    amountDue?: number;
    amountPaid?: number;
  };
  customer: {
    id: number;
    name?: string;
    contactPerson?: string;
    email: string;
  };
  onPaymentSuccess: (payment: any) => void;
  onPaymentError: (error: string) => void;
}

const ManualPaymentForm: React.FC<ManualPaymentFormProps> = ({
  invoice,
  customer,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [formData, setFormData] = useState({
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'manual',
    notes: '',
    reference: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.authPost('/payments', {
        invoiceId: invoice.id,
        customerId: customer.id,
        amount: parseFloat(formData.amount),
        paymentDate: formData.paymentDate,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        reference: formData.reference
      });

      onPaymentSuccess(response);
    } catch (err: any) {
      setError(err.message || 'Failed to record payment');
      onPaymentError(err.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount);
  };

  const outstandingBalance = (invoice.amountDue || invoice.totalAmount) - (invoice.amountPaid || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Header */}
        <div className="text-center p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg border border-gray-200">
          <DollarSign className="mx-auto h-8 w-8 text-gray-500 mb-2" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Record Manual Payment
          </h3>
          <p className="text-gray-600 text-sm">
            Manually record a payment that has already been received.
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center"
          >
            <span className="text-red-700 text-sm">{error}</span>
          </motion.div>
        )}

        {/* Outstanding Balance */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex justify-between items-center text-sm">
            <span className="text-blue-700 font-medium">Outstanding Balance:</span>
            <span className="font-semibold text-blue-900">
              {formatCurrency(outstandingBalance, invoice.currency)}
            </span>
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Amount
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              min="0"
              max={outstandingBalance}
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
              required
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Maximum: {formatCurrency(outstandingBalance, invoice.currency)}
          </p>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <select
            value={formData.paymentMethod}
            onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="manual">Manual Entry</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="paypal">PayPal</option>
            <option value="credit_card">Credit Card</option>
          </select>
        </div>

        {/* Payment Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline h-4 w-4 mr-1" />
            Payment Date
          </label>
          <input
            type="date"
            value={formData.paymentDate}
            onChange={(e) => handleInputChange('paymentDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Reference */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="inline h-4 w-4 mr-1" />
            Reference/Check Number
          </label>
          <input
            type="text"
            value={formData.reference}
            onChange={(e) => handleInputChange('reference', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Optional reference number"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Additional payment details..."
          />
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading || !formData.amount || parseFloat(formData.amount) <= 0}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 mr-2" />
              Recording Payment...
            </>
          ) : (
            <>
              <DollarSign className="h-5 w-5 mr-2" />
              Record Payment
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
};

export default ManualPaymentForm;
