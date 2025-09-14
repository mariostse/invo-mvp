import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CreditCard,
  DollarSign,
  Banknote
} from 'lucide-react';
import { useStripeConnect } from '../../hooks/useStripeConnect';
import ConnectedPaymentForm from './ConnectedPaymentForm';
import StripeCheckoutForm from './StripeCheckoutForm';
import ManualPaymentForm from './ManualPaymentForm';

interface PaymentMethodSelectorProps {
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
    billingAddressLine1?: string;
    billingCity?: string;
    billingState?: string;
    billingPostalCode?: string;
    billingCountry?: string;
  };
  onPaymentSuccess: (payment: any) => void;
  onPaymentError: (error: string) => void;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  invoice,
  customer,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'stripe' | 'connect' | 'manual'>('stripe');
  const { canAcceptPayments } = useStripeConnect();

  const paymentMethods = [
    {
      id: 'connect',
      name: 'Stripe Connect',
      description: 'Direct payment to your account',
      icon: Banknote,
      available: canAcceptPayments,
      color: 'blue'
    },
    {
      id: 'stripe',
      name: 'Stripe Checkout',
      description: 'Redirect to secure checkout',
      icon: CreditCard,
      available: true,
      color: 'purple'
    },
    {
      id: 'manual',
      name: 'Manual Entry',
      description: 'Record payment details',
      icon: DollarSign,
      available: true,
      color: 'gray'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose Payment Method</h3>

      <div className="grid gap-3">
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          const isDisabled = !method.available;

          return (
            <motion.label
              key={method.id}
              whileHover={!isDisabled ? { scale: 1.02 } : {}}
              whileTap={!isDisabled ? { scale: 0.98 } : {}}
              className={`
                relative p-4 rounded-lg border-2 cursor-pointer transition-all
                ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-300'}
              `}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={isSelected}
                onChange={(e) => setSelectedMethod(e.target.value as typeof selectedMethod)}
                disabled={isDisabled}
                className="sr-only"
              />

              <div className="flex items-center space-x-3">
                <div className={`
                  p-2 rounded-lg
                  ${method.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                    method.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                    'bg-gray-100 text-gray-600'}
                `}>
                  <Icon className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <div className="font-medium text-gray-900">{method.name}</div>
                  <div className="text-sm text-gray-600">{method.description}</div>
                  {isDisabled && method.id === 'connect' && (
                    <div className="text-xs text-orange-600 mt-1">
                      Set up payments to enable this option
                    </div>
                  )}
                </div>

                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center"
                  >
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </motion.div>
                )}
              </div>
            </motion.label>
          );
        })}
      </div>

      {/* Render selected payment method */}
      <motion.div
        key={selectedMethod}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6"
      >
        {selectedMethod === 'connect' && canAcceptPayments && (
          <ConnectedPaymentForm
            invoice={invoice}
            customer={customer}
            onPaymentSuccess={onPaymentSuccess}
            onPaymentError={onPaymentError}
          />
        )}

        {selectedMethod === 'stripe' && (
          <StripeCheckoutForm
            invoice={invoice}
            customer={customer}
            onPaymentSuccess={onPaymentSuccess}
            onPaymentError={onPaymentError}
          />
        )}

        {selectedMethod === 'manual' && (
          <ManualPaymentForm
            invoice={invoice}
            customer={customer}
            onPaymentSuccess={onPaymentSuccess}
            onPaymentError={onPaymentError}
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export default PaymentMethodSelector;
