import { api } from '../../../common/utils/api';
import { API_ENDPOINTS } from '../../../common/constants';

// Payment service
export const paymentService = {
  // Get all payments with filters
  async getPayments(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.PAYMENTS.LIST}?${queryParams.toString()}`
      : API_ENDPOINTS.PAYMENTS.LIST;
      
    return api.authGet(endpoint);
  },

  // Get single payment by ID
  async getPayment(id) {
    return api.authGet(API_ENDPOINTS.PAYMENTS.DETAIL(id));
  },

  // Create new payment
  async createPayment(paymentData) {
    return api.authPost(API_ENDPOINTS.PAYMENTS.CREATE, paymentData);
  },

  // Update existing payment
  async updatePayment(id, paymentData) {
    return api.authPut(API_ENDPOINTS.PAYMENTS.UPDATE(id), paymentData);
  },

  // Delete payment
  async deletePayment(id) {
    return api.authDelete(API_ENDPOINTS.PAYMENTS.DELETE(id));
  },

  // Get payment statistics
  async getPaymentStats(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `/api/payments/stats?${queryParams.toString()}`
      : '/api/payments/stats';
      
    return api.authGet(endpoint);
  },

  // Get payments by method
  async getPaymentsByMethod(method) {
    return api.authGet(`/api/payments/method/${method}`);
  },

  // Get payments by date range
  async getPaymentsByDateRange(startDate, endDate) {
    return api.authGet(`/api/payments/date-range?start=${startDate}&end=${endDate}`);
  },

  // Get overdue payments
  async getOverduePayments() {
    return api.authGet('/api/payments/overdue');
  },

  // Process refund
  async processRefund(paymentId, refundData) {
    return api.authPost(`/api/payments/${paymentId}/refund`, refundData);
  },

  // Get payment methods
  async getPaymentMethods() {
    return api.authGet('/api/payments/methods');
  },
};
