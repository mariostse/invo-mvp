import React, { useState, useEffect, useMemo } from 'react';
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
import { ConnectedPaymentFormProps, PaymentIntentData } from '../../types/stripeConnect';
import SimplePaymentForm from './SimplePaymentForm';

// Dynamic imports to handle potential module resolution issues
let loadStripe: any = null;
let Elements: any = null;
let CardElement: any = null;
let useStripe: any = null;
let useElements: any = null;

try {
  const stripeJs = require('@stripe/stripe-js');
  const reactStripeJs = require('@stripe/react-stripe-js');
  loadStripe = stripeJs.loadStripe;
  Elements = reactStripeJs.Elements;
  CardElement = reactStripeJs.CardElement;
  useStripe = reactStripeJs.useStripe;
  useElements = reactStripeJs.useElements;
} catch (error) {
  console.warn('Stripe packages not available, falling back to simple payment form');
}

interface PaymentFormContentProps extends ConnectedPaymentFormProps {}

// Stripe-enabled payment form component
const StripePaymentForm: React.FC<PaymentFormContentProps> = (props) => {
  // Always call hooks in the exact same order every time
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [paymentIntentData, setPaymentIntentData] = useState<PaymentIntentData | null>(null);
  const [platformFee, setPlatformFee] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [cardElementComplete, setCardElementComplete] = useState(false);

  useEffect(() => {
    createPaymentIntent();
  }, []);

  const createPaymentIntent = async () => {
    try {
      setError(null);
      const response = await api.authPost(`/invoices/${props.invoice.id}/connected-payment-intent`);
      setPaymentIntentData(response.data);
      setPlatformFee(response.data.platformFee / 100); // Convert from cents
    } catch (err: any) {
      setError(err.message || 'Failed to initialize payment. Please try again.');
      props.onPaymentError(err.message || 'Failed to initialize payment');
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    if (!cardElement || !paymentIntentData) return;

    setProcessing(true);
    setError(null);

    try {
      const result = await stripe.confirmCardPayment(
        paymentIntentData.clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: props.customer.contactPerson || props.customer.name || 'Customer',
              email: props.customer.email,
              address: props.customer.billingAddressLine1 ? {
                line1: props.customer.billingAddressLine1,
                city: props.customer.billingCity || '',
                state: props.customer.billingState || '',
                postal_code: props.customer.billingPostalCode || '',
                country: props.customer.billingCountry || 'US'
              } : undefined
            }
          }
        },
        {
          stripeAccount: paymentIntentData.stripeAccountId
        }
      );

      if (result.error) {
        setError(result.error.message || 'Payment failed');
        props.onPaymentError(result.error.message || 'Payment failed');
      } else if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        props.onPaymentSuccess(result.paymentIntent);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Payment processing failed. Please try again.';
      setError(errorMessage);
      props.onPaymentError(errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  const invoiceAmount = (props.invoice.amountDue || props.invoice.totalAmount) || 0;
  const finalAmount = invoiceAmount;

  if (!paymentIntentData) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
      >
        <Loader2 className="mx-auto h-12 w-12 text-blue-500 mb-6 animate-spin" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Initializing Payment
        </h3>
        <p className="text-gray-600">Setting up secure payment processing...</p>
      </motion.div>
    );
  }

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
              {formatCurrency(finalAmount, props.invoice.currency)}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm text-blue-600 mt-2">
            <span>Processing Fee:</span>
            <span>{formatCurrency(platformFee, props.invoice.currency)}</span>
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
        {/* Card Input */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            Payment Information
          </h3>

          <div className="p-4 border-2 border-gray-200 rounded-lg focus-within:border-blue-500 transition-colors">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#374151',
                    fontFamily: '"Inter", system-ui, sans-serif',
                    '::placeholder': {
                      color: '#9CA3AF'
                    }
                  },
                  invalid: {
                    color: '#EF4444'
                  }
                },
                hidePostalCode: true
              }}
              onChange={(event: any) => {
                setCardElementComplete(event.complete);
                if (event.error) {
                  setError(event.error.message);
                } else {
                  setError(null);
                }
              }}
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
                Your payment information is encrypted and processed securely by Stripe.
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
          disabled={processing || !stripe || !cardElementComplete}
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
              Pay {formatCurrency(finalAmount, props.invoice.currency)}
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
};

// Elements wrapper component that only renders when Stripe is available
const StripeElementsWrapper: React.FC<PaymentFormContentProps> = (props) => {
  // Always call hooks at the top level
  const stripePromise = useMemo(() => {
    if (!loadStripe) {
      return null;
    }
    const stripePublishableKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
    if (!stripePublishableKey) {
      console.error('REACT_APP_STRIPE_PUBLISHABLE_KEY is not configured');
      return null;
    }
    return loadStripe(stripePublishableKey);
  }, []);

  if (!stripePromise) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Configuration Error
        </h3>
        <p className="text-gray-600">
          Stripe is not properly configured. Please contact support.
        </p>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <StripePaymentForm {...props} />
    </Elements>
  );
};

const PaymentFormContent: React.FC<PaymentFormContentProps> = (props) => {
  // If Stripe packages are not available, use the simple form
  if (!loadStripe || !Elements || !CardElement || !useStripe || !useElements) {
    return (
      <SimplePaymentForm
        invoice={props.invoice}
        customer={props.customer}
        onPaymentSuccess={props.onPaymentSuccess}
        onPaymentError={props.onPaymentError}
      />
    );
  }

  return <StripeElementsWrapper {...props} />;
};

// Main export component
export const ConnectedPaymentForm: React.FC<ConnectedPaymentFormProps> = (props) => {
  return <PaymentFormContent {...props} />;
};

export default ConnectedPaymentForm;
