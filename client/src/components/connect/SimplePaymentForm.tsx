import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CreditCard,
  Shield,
  AlertCircle,
  CheckCircle,
  Loader2,
  DollarSign
} from 'lucide-react';
import { api } from '../../common/utils/api';

interface SimplePaymentFormProps {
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

const SimplePaymentForm: React.FC<SimplePaymentFormProps> = ({
  invoice,
  customer,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProcessing(true);
    setError(null);

    try {
      // Create a payment intent using your backend
      const response = await api.authPost(`/invoices/${invoice.id}/connected-payment-intent`);

      // Here you would typically integrate with Stripe Elements or your payment processor
      // For now, we'll simulate a successful payment
      setTimeout(() => {
        onPaymentSuccess({
          id: 'simulated_payment_' + Date.now(),
          amount: invoice.totalAmount,
          status: 'succeeded',
          paymentMethod: 'card'
        });
        setProcessing(false);
      }, 2000);

    } catch (err: any) {
      setError(err.message || 'Payment processing failed. Please try again.');
      onPaymentError(err.message || 'Payment processing failed. Please try again.');
      setProcessing(false);
    }
  };

  const invoiceAmount = (invoice.amountDue || invoice.totalAmount) || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <CreditCard className="mx-auto h-12 w-12 text-blue-500 mb-4" />
        </motion.div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Secure Payment
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          Enter your payment information below. Your data is encrypted and secure.
        </p>
        <div className="bg-white/50 rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-blue-700 font-medium">Amount to pay:</span>
            <span className="font-semibold text-blue-900">
              {formatCurrency(invoiceAmount, invoice.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center"
        >
          <AlertCircle className="h-5 w-5 text-red-500 mr-3" />
          <span className="text-red-700">{error}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Card Number
          </label>
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            required
          />
        </div>

        {/* Cardholder Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cardholder Name
          </label>
          <input
            type="text"
            value={cardholderName}
            onChange={(e) => setCardholderName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="John Doe"
            required
          />
        </div>

        {/* Expiry Date and CVV */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expiry Date
            </label>
            <input
              type="text"
              value={expiryDate}
              onChange={(e) => setExpiryDate(formatExpiry(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="MM/YY"
              maxLength={5}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CVV
            </label>
            <input
              type="text"
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="123"
              maxLength={4}
              required
            />
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start">
            <Shield className="h-5 w-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-green-800 font-medium mb-1">Secure Payment</p>
              <p className="text-green-700">
                Your payment information is encrypted and processed securely.
                We do not store your card details on our servers.
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={processing}
          className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center shadow-lg"
        >
          {processing ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 mr-2" />
              Processing Payment...
            </>
          ) : (
            <>
              <DollarSign className="h-5 w-5 mr-2" />
              Pay {formatCurrency(invoiceAmount, invoice.currency)}
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
};

export default SimplePaymentForm;
