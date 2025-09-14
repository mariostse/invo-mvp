import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  CreditCard,
  Banknote,
  Building
} from 'lucide-react';
import { api } from '../../common/utils/api';
import { ConnectAccountStatusProps, StripeConnectAccountAttributes } from '../../types/stripeConnect';

const ConnectAccountStatus: React.FC<ConnectAccountStatusProps> = ({ account, onRefresh }) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (onRefresh) {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    }
  };

  const handleOpenDashboard = async () => {
    try {
      const response = await api.authGet('/connect/dashboard-link');
      window.open(response.data.dashboardUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error opening Stripe dashboard:', error);
    }
  };

  const handleCompleteSetup = () => {
    if (account.onboardingUrl) {
      window.location.href = account.onboardingUrl;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100 border-green-200';
      case 'pending': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'restricted': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'pending': return <AlertTriangle className="h-4 w-4" />;
      case 'restricted': return <XCircle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center">
          <Building className="h-6 w-6 text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Payment Account Status</h3>
            <p className="text-sm text-gray-600">Manage your Stripe Connect account</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center px-3 py-2 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </motion.button>
      </div>

      {/* Status Overview */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-gray-700">Account Status</span>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(account.status)}`}>
            {getStatusIcon(account.status)}
            <span className="ml-1">{formatStatus(account.status)}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Charges Status */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <CreditCard className="h-5 w-5 text-gray-600 mr-2" />
              <span className="text-sm font-medium text-gray-700">Accept Payments</span>
            </div>
            <div className={`flex items-center ${account.chargesEnabled ? 'text-green-600' : 'text-red-600'}`}>
              {account.chargesEnabled ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">Enabled</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">Disabled</span>
                </>
              )}
            </div>
          </div>

          {/* Payouts Status */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <Banknote className="h-5 w-5 text-gray-600 mr-2" />
              <span className="text-sm font-medium text-gray-700">Receive Payouts</span>
            </div>
            <div className={`flex items-center ${account.payoutsEnabled ? 'text-green-600' : 'text-red-600'}`}>
              {account.payoutsEnabled ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">Enabled</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">Disabled</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Country:</span>
            <span className="ml-2 font-medium">{account.country}</span>
          </div>
          <div>
            <span className="text-gray-600">Currency:</span>
            <span className="ml-2 font-medium">{account.currency.toUpperCase()}</span>
          </div>
          {account.businessName && (
            <div className="md:col-span-2">
              <span className="text-gray-600">Business:</span>
              <span className="ml-2 font-medium">{account.businessName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Required Alert */}
      {account.requiresAction && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mx-6 mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
        >
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-yellow-800 mb-2">Action Required</h4>
              <p className="text-yellow-700 mb-3">
                Complete your account setup to continue receiving payments.
              </p>
              {account.requiresActionFields && account.requiresActionFields.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium text-yellow-800 mb-1">Required information:</p>
                  <ul className="text-xs text-yellow-700 space-y-1">
                    {account.requiresActionFields.map((field, index) => (
                      <li key={index} className="flex items-center">
                        <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-2"></span>
                        {field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCompleteSetup}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
              >
                Complete Setup
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Capabilities */}
      {account.capabilities && (
        <div className="px-6 pb-4">
          <h4 className="font-medium text-gray-900 mb-3">Account Capabilities</h4>
          <div className="space-y-2">
            {Object.entries(account.capabilities).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 capitalize">
                  {key.replace(/_/g, ' ')}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  value === 'active' ? 'bg-green-100 text-green-800' :
                  value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="px-6 pb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleOpenDashboard}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Open Stripe Dashboard
          </motion.button>

          {account.requiresAction && account.onboardingUrl && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCompleteSetup}
              className="flex-1 bg-yellow-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
            >
              Complete Setup
            </motion.button>
          )}
        </div>

        {/* Fee Information */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-xs text-gray-600 text-center">
            Platform Fee: {account.platformFeePercentage}% + ${(account.platformFeeFixed / 100).toFixed(2)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ConnectAccountStatus;
