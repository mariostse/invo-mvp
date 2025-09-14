import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CreditCard, ExternalLink, Loader2 } from 'lucide-react';
import { api } from '../../common/utils/api';

interface StripeCheckoutFormProps {
  invoice: {
    id: number;
    totalAmount: number;
    currency: string;
    invoiceNumber: string;
    amountDue?: number;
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

const StripeCheckoutForm: React.FC<StripeCheckoutFormProps> = ({
  invoice,
  customer,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [loading, setLoading] = useState(false);

  const handleStripeCheckout = async () => {
    setLoading(true);

    try {
      const response = await api.authPost('/payments/stripe/checkout', {
        invoiceId: invoice.id,
        successUrl: `${window.location.origin}/invoices/${invoice.id}?payment=success`,
        cancelUrl: `${window.location.origin}/invoices/${invoice.id}?payment=cancelled`
      });

      // Redirect to Stripe Checkout
      window.location.href = response.sessionUrl;
    } catch (err: any) {
      onPaymentError(err.message || 'Failed to create checkout session');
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <CreditCard className="mx-auto h-12 w-12 text-purple-500 mb-4" />
        </motion.div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Secure Payment Processing
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          You'll be redirected to Stripe's secure checkout page to complete your payment.
        </p>
        <div className="bg-white/50 rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Amount to pay:</span>
            <span className="font-semibold text-purple-900">
              {formatCurrency((invoice.amountDue || invoice.totalAmount), invoice.currency)}
            </span>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStripeCheckout}
          disabled={loading}
          className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 mr-2" />
              Creating checkout...
            </>
          ) : (
            <>
              <ExternalLink className="h-5 w-5 mr-2" />
              Proceed to Checkout
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default StripeCheckoutForm;
