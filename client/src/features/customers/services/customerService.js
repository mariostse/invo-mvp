import { api, authenticatedRequest } from '../../../common/utils/api';
import { API_ENDPOINTS } from '../../../common/constants';

// Customer service
export const customerService = {
  // Get all customers with filters
  async getCustomers(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.CUSTOMERS.LIST}?${queryParams.toString()}`
      : API_ENDPOINTS.CUSTOMERS.LIST;
      
    return api.get(endpoint);
  },

  // Get single customer by ID
  async getCustomer(id) {
    return api.get(API_ENDPOINTS.CUSTOMERS.DETAIL(id));
  },

  // Create new customer
  async createCustomer(customerData) {
    // Send as x-www-form-urlencoded and duplicate critical fields in query for resilience
    const form = new URLSearchParams();
    Object.entries(customerData || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        form.append(key, String(value));
      }
    });
    const qs = new URLSearchParams();
    if (customerData?.name || customerData?.companyName || customerData?.contactPerson) {
      qs.set('name', String((customerData.name || customerData.companyName || customerData.contactPerson))); 
    }
    if (customerData?.email) {
      qs.set('email', String(customerData.email));
    }
    const endpoint = qs.toString() 
      ? `${API_ENDPOINTS.CUSTOMERS.CREATE}?${qs.toString()}` 
      : API_ENDPOINTS.CUSTOMERS.CREATE;

    return api.post(endpoint, customerData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
  },

  // Update existing customer
  async updateCustomer(id, customerData) {
    return api.put(API_ENDPOINTS.CUSTOMERS.UPDATE(id), customerData);
  },

  // Delete customer
  async deleteCustomer(id) {
    return api.delete(API_ENDPOINTS.CUSTOMERS.DELETE(id));
  },

  // Search customers
  async searchCustomers(query) {
    return api.get(`/api/customers/search?q=${encodeURIComponent(query)}`);
  },

  // Get customer statistics
  async getCustomerStats() {
    return api.get('/api/customers/stats');
  },

  // Get customers by status
  async getCustomersByStatus(status) {
    return api.get(`/api/customers/status/${status}`);
  },

  // Get customer invoices
  async getCustomerInvoices(customerId) {
    return api.get(`/api/customers/${customerId}/invoices`);
  },

  // Get customer payments
  async getCustomerPayments(customerId) {
    return api.get(`/api/customers/${customerId}/payments`);
  },
};
