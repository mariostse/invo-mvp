import { api } from '../../../common/utils/api';
import { API_ENDPOINTS } from '../../../common/constants';

// Dashboard service
export const dashboardService = {
  // Get dashboard overview data
  async getDashboardOverview(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.REPORTS.DASHBOARD}?${queryParams.toString()}`
      : API_ENDPOINTS.REPORTS.DASHBOARD;
      
    return api.authGet(endpoint);
  },

  // Get recent invoices
  async getRecentInvoices(limit = 10) {
    return api.authGet(`/api/dashboard/recent-invoices?limit=${limit}`);
  },

  // Get recent payments
  async getRecentPayments(limit = 10) {
    return api.authGet(`/api/dashboard/recent-payments?limit=${limit}`);
  },

  // Get overdue invoices summary
  async getOverdueSummary() {
    return api.authGet('/api/dashboard/overdue-summary');
  },

  // Get revenue summary
  async getRevenueSummary(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `/api/dashboard/revenue-summary?${queryParams.toString()}`
      : '/api/dashboard/revenue-summary';
      
    return api.authGet(endpoint);
  },

  // Get customer summary
  async getCustomerSummary() {
    return api.authGet('/api/dashboard/customer-summary');
  },

  // Get invoice status summary
  async getInvoiceStatusSummary() {
    return api.authGet('/api/dashboard/invoice-status-summary');
  },

  // Get payment method summary
  async getPaymentMethodSummary() {
    return api.authGet('/api/dashboard/payment-method-summary');
  },

  // Get monthly trends
  async getMonthlyTrends(year) {
    return api.authGet(`/api/dashboard/monthly-trends?year=${year}`);
  },

  // Get quarterly trends
  async getQuarterlyTrends(year) {
    return api.authGet(`/api/dashboard/quarterly-trends?year=${year}`);
  },

  // Get yearly comparison
  async getYearlyComparison(years = []) {
    const yearParams = years.join(',');
    return api.authGet(`/api/dashboard/yearly-comparison?years=${yearParams}`);
  },
};
