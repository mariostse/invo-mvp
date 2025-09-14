import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  CreditCard,
  Building,
  User,
  Globe,
  Mail,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { api } from '../../common/utils/api';
import { StripeConnectSetupProps, ConnectAccountData, StripeConnectAccountAttributes } from '../../types/stripeConnect';

const StripeConnectSetup: React.FC<StripeConnectSetupProps> = ({ onSetupComplete }) => {
  const [step, setStep] = useState<'info' | 'connecting' | 'onboarding'>('info');
  const [connectAccount, setConnectAccount] = useState<StripeConnectAccountAttributes | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ConnectAccountData>({
    country: 'US',
    email: '',
    businessType: 'individual' as 'individual' | 'company',
    businessName: '',
    firstName: '',
    lastName: ''
  });

  // Check existing Connect account
  useEffect(() => {
    checkExistingAccount();
  }, []);

  const checkExistingAccount = async () => {
    try {
      setLoading(true);
      const response = await api.authGet('/connect/account');
      if (response.data) {
        setConnectAccount(response.data);
        if (response.data.onboardingCompleted) {
          onSetupComplete();
        }
      }
    } catch (err) {
      console.error('Error checking Connect account:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.authPost('/connect/create', formData);
      setConnectAccount(response.data);
      setStep('connecting');

      // Get onboarding link and redirect
      const linkResponse = await api.authGet('/connect/onboarding-link');
      window.location.href = linkResponse.data.onboardingUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to create Connect account');
      setLoading(false);
    }
  };

  const handleFormChange = (field: keyof ConnectAccountData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (connectAccount?.onboardingCompleted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <CheckCircle className="mx-auto h-20 w-20 text-green-500 mb-6" />
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Payments Ready!
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-md mx-auto">
          Your Stripe Connect account is set up and ready to receive payments.
          Funds are deposited directly to your bank account.
        </p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onSetupComplete}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Continue to Dashboard
        </motion.button>
      </motion.div>
    );
  }

  if (connectAccount && !connectAccount.onboardingCompleted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="mx-auto h-16 w-16 text-blue-500 mb-6" />
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Setting up your account...
        </h2>
        <p className="text-gray-600 mb-6">
          You'll be redirected to Stripe to complete your account setup.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
          <p className="text-sm text-blue-800">
            If you weren't redirected automatically,
            <button
              onClick={() => window.location.href = connectAccount.onboardingUrl || ''}
              className="ml-1 text-blue-600 hover:text-blue-800 underline"
            >
              click here
            </button>
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <CreditCard className="mx-auto h-16 w-16 text-blue-500 mb-4" />
        </motion.div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Enable Payment Processing
        </h1>
        <p className="text-lg text-gray-600">
          Connect your Stripe account to start receiving payments from your invoices.
        </p>
      </div>

      {/* Info Step */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white p-8 rounded-xl shadow-lg border border-gray-200"
      >
        <h2 className="text-2xl font-semibold mb-6 text-center">Get Started</h2>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center"
          >
            <AlertCircle className="h-5 w-5 text-red-500 mr-3" />
            <span className="text-red-700">{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleCreateAccount} className="space-y-6">
          {/* Country Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="inline h-4 w-4 mr-1" />
              Country
            </label>
            <select
              value={formData.country}
              onChange={(e) => handleFormChange('country', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="US">🇺🇸 United States</option>
              <option value="GB">🇬🇧 United Kingdom</option>
              <option value="CA">🇨🇦 Canada</option>
              <option value="AU">🇦🇺 Australia</option>
              <option value="DE">🇩🇪 Germany</option>
              <option value="FR">🇫🇷 France</option>
              <option value="ES">🇪🇸 Spain</option>
              <option value="IT">🇮🇹 Italy</option>
              <option value="NL">🇳🇱 Netherlands</option>
              <option value="BE">🇧🇪 Belgium</option>
              <option value="AT">🇦🇹 Austria</option>
              <option value="PT">🇵🇹 Portugal</option>
              <option value="IE">🇮🇪 Ireland</option>
              <option value="FI">🇫🇮 Finland</option>
              <option value="DK">🇩🇰 Denmark</option>
              <option value="NO">🇳🇴 Norway</option>
              <option value="SE">🇸🇪 Sweden</option>
              <option value="JP">🇯🇵 Japan</option>
              <option value="MX">🇲🇽 Mexico</option>
              <option value="BR">🇧🇷 Brazil</option>
              <option value="IN">🇮🇳 India</option>
              <option value="CN">🇨🇳 China</option>
              <option value="SG">🇸🇬 Singapore</option>
              <option value="HK">🇭🇰 Hong Kong</option>
              <option value="KR">🇰🇷 South Korea</option>
              <option value="NZ">🇳🇿 New Zealand</option>
              <option value="CH">🇨🇭 Switzerland</option>
            </select>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="inline h-4 w-4 mr-1" />
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleFormChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="your@email.com"
              required
            />
          </div>

          {/* Business Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="relative">
                <input
                  type="radio"
                  name="businessType"
                  value="individual"
                  checked={formData.businessType === 'individual'}
                  onChange={(e) => handleFormChange('businessType', e.target.value as 'individual' | 'company')}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-200 rounded-lg cursor-pointer peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:border-gray-300 transition-colors">
                  <User className="h-8 w-8 text-blue-500 mb-2" />
                  <div className="font-medium">Individual</div>
                  <div className="text-sm text-gray-500">Freelancer, consultant, sole proprietor</div>
                </div>
              </label>

              <label className="relative">
                <input
                  type="radio"
                  name="businessType"
                  value="company"
                  checked={formData.businessType === 'company'}
                  onChange={(e) => handleFormChange('businessType', e.target.value as 'individual' | 'company')}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-200 rounded-lg cursor-pointer peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:border-gray-300 transition-colors">
                  <Building className="h-8 w-8 text-blue-500 mb-2" />
                  <div className="font-medium">Company</div>
                  <div className="text-sm text-gray-500">Business, LLC, corporation, partnership</div>
                </div>
              </label>
            </div>
          </div>

          {/* Business Name or Individual Names */}
          {formData.businessType === 'company' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Name
              </label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => handleFormChange('businessName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your Company Name"
                required
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleFormChange('firstName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleFormChange('lastName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
          )}

          {/* Info Box */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-blue-50 border border-blue-200 rounded-lg p-6"
          >
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              What happens next?
            </h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                You'll be redirected to Stripe's secure onboarding
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Provide your tax information and bank details
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Verify your identity (required by law)
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Start receiving payments immediately
              </li>
            </ul>
          </motion.div>

          {/* Submit Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading || !formData.email}
            className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 mr-2" />
                Setting up account...
              </>
            ) : (
              'Continue with Stripe'
            )}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default StripeConnectSetup;
