import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Settings, CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';
import StripeConnectSetup from '../components/connect/StripeConnectSetup';
import ConnectAccountStatus from '../components/connect/ConnectAccountStatus';
import { useStripeConnect } from '../hooks/useStripeConnect';

const StripeConnectSettings: React.FC = () => {
  const { connectAccount, loading, refreshAccount } = useStripeConnect();
  const [setupComplete, setSetupComplete] = useState(false);

  const handleSetupComplete = () => {
    setSetupComplete(true);
    refreshAccount();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-foreground">Loading payment settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-4 mb-4">
            <Link
              to="/dashboard"
              className="p-2 text-gray-400 hover:text-gray-300 rounded-md hover:bg-gray-700"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center">
                <Settings className="h-8 w-8 mr-3 text-blue-500" />
                Payment Settings
              </h1>
              <p className="mt-2 text-muted-foreground">
                Configure your Stripe Connect account to accept payments
              </p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-8">
          {/* Setup Section */}
          {!connectAccount && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-lg border border-gray-200 p-8"
            >
              <div className="text-center mb-8">
                <CreditCard className="mx-auto h-16 w-16 text-blue-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Enable Payment Processing
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Set up your Stripe Connect account to start accepting payments directly from your customers.
                  Funds are deposited straight to your bank account.
                </p>
              </div>

              <StripeConnectSetup onSetupComplete={handleSetupComplete} />
            </motion.div>
          )}

          {/* Account Management Section */}
          {connectAccount && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Account Status */}
              <ConnectAccountStatus
                account={connectAccount}
                onRefresh={refreshAccount}
              />

              {/* Setup Completion */}
              {connectAccount.onboardingCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-green-50 border border-green-200 rounded-lg p-6"
                >
                  <div className="flex items-start">
                    <CreditCard className="h-6 w-6 text-green-600 mt-0.5 mr-3" />
                    <div>
                      <h3 className="text-lg font-semibold text-green-900 mb-2">
                        Payments Ready!
                      </h3>
                      <p className="text-green-700 mb-4">
                        Your Stripe Connect account is fully set up and ready to accept payments.
                        You can now collect payments directly from your invoices.
                      </p>
                      <div className="text-sm text-green-600">
                        <p>• Payments go directly to your bank account</p>
                        <p>• Low processing fees with transparent pricing</p>
                        <p>• Secure processing handled by Stripe</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Getting Started */}
              {!connectAccount.onboardingCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-blue-50 border border-blue-200 rounded-lg p-6"
                >
                  <h3 className="text-lg font-semibold text-blue-900 mb-3">
                    Getting Started with Payments
                  </h3>
                  <div className="space-y-3 text-sm text-blue-700">
                    <div className="flex items-start">
                      <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                        1
                      </span>
                      <span>Complete your account setup with Stripe</span>
                    </div>
                    <div className="flex items-start">
                      <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                        2
                      </span>
                      <span>Verify your identity and bank details</span>
                    </div>
                    <div className="flex items-start">
                      <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                        3
                      </span>
                      <span>Start collecting payments from your invoices</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Help Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-50 border border-gray-200 rounded-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Need Help?
            </h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                • <strong>Setup Process:</strong> The setup takes about 10-15 minutes and requires your tax ID and bank details
              </p>
              <p>
                • <strong>Fees:</strong> You pay only 2.9% + $0.30 per transaction (lower than most payment processors)
              </p>
              <p>
                • <strong>Security:</strong> All payments are processed securely by Stripe with bank-level security
              </p>
              <p>
                • <strong>Support:</strong> Contact us if you need help with the setup process
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default StripeConnectSettings;
