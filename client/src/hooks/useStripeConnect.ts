import { useState, useEffect, useCallback } from 'react';
import { api } from '../common/utils/api';
import {
  UseStripeConnectReturn,
  ConnectAccountData,
  StripeConnectAccountAttributes
} from '../types/stripeConnect';

export const useStripeConnect = (): UseStripeConnectReturn => {
  const [connectAccount, setConnectAccount] = useState<StripeConnectAccountAttributes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch account on mount
  useEffect(() => {
    fetchConnectAccount();
  }, []);

  const fetchConnectAccount = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.authGet('/connect/account');
      setConnectAccount(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch Connect account');
    } finally {
      setLoading(false);
    }
  }, []);

  const createAccount = useCallback(async (accountData: ConnectAccountData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.authPost('/connect/create', accountData);
      setConnectAccount(response.data);

      // Get onboarding URL and redirect
      const linkResponse = await api.authGet('/connect/onboarding-link');
      window.location.href = linkResponse.data.onboardingUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to create Connect account');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAccount = useCallback(async () => {
    await fetchConnectAccount();
  }, [fetchConnectAccount]);

  const getOnboardingUrl = useCallback(async (): Promise<string> => {
    try {
      const response = await api.authGet('/connect/onboarding-link');
      return response.data.onboardingUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to get onboarding URL');
      throw err;
    }
  }, []);

  const getDashboardUrl = useCallback(async (): Promise<string> => {
    try {
      const response = await api.authGet('/connect/dashboard-link');
      return response.data.dashboardUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to get dashboard URL');
      throw err;
    }
  }, []);

  // Computed properties
  const isSetupComplete = connectAccount?.onboardingCompleted || false;
  const canAcceptPayments = connectAccount?.chargesEnabled || false;
  const requiresAction = connectAccount?.requiresAction || false;

  return {
    connectAccount,
    loading,
    error,
    createAccount,
    refreshAccount,
    getOnboardingUrl,
    getDashboardUrl,
    isSetupComplete,
    canAcceptPayments,
    requiresAction
  };
};
