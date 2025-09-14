import { api } from '../../../common/utils/api';
import { API_ENDPOINTS } from '../../../common/constants';

// Invoice service
export const invoiceService = {
  // Get all invoices with filters
  async getInvoices(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.INVOICES.LIST}?${queryParams.toString()}`
      : API_ENDPOINTS.INVOICES.LIST;
      
    return api.authGet(endpoint);
  },

  // Get single invoice by ID
  async getInvoice(id) {
    return api.authGet(API_ENDPOINTS.INVOICES.DETAIL(id));
  },

  // Create new invoice
  async createInvoice(invoiceData) {
    return api.authPost(API_ENDPOINTS.INVOICES.CREATE, invoiceData);
  },

  // Update existing invoice
  async updateInvoice(id, invoiceData) {
    return api.authPut(API_ENDPOINTS.INVOICES.UPDATE(id), invoiceData);
  },

  // Delete invoice
  async deleteInvoice(id) {
    return api.authDelete(API_ENDPOINTS.INVOICES.DELETE(id));
  },

  // Get invoice statistics
  async getInvoiceStats(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `/api/invoices/stats?${queryParams.toString()}`
      : '/api/invoices/stats';
      
    return api.authGet(endpoint);
  },

  // Send invoice
  async sendInvoice(id, emailData = {}) {
    return api.authPost(`/api/invoices/${id}/send`, emailData);
  },

  // Mark invoice as paid
  async markAsPaid(id, paymentData = {}) {
    return api.authPost(`/api/invoices/${id}/mark-paid`, paymentData);
  },

  // Get overdue invoices
  async getOverdueInvoices() {
    return api.authGet('/api/invoices/overdue');
  },

  // Get due this week invoices
  async getDueThisWeekInvoices() {
    return api.authGet('/api/invoices/due-this-week');
  },
};
