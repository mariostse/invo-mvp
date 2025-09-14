import { api } from '../../../common/utils/api';
import { API_ENDPOINTS } from '../../../common/constants';

// Reports service
export const reportService = {
  // Get dashboard summary data
  async getDashboardSummary(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.REPORTS.DASHBOARD_SUMMARY}?${queryParams.toString()}`
      : API_ENDPOINTS.REPORTS.DASHBOARD_SUMMARY;
      
    return api.authGet(endpoint);
  },

  // Get dashboard data
  async getDashboardData(filters = {}) {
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

  // Get aging report data
  async getAgingReport(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.REPORTS.AGING}?${queryParams.toString()}`
      : API_ENDPOINTS.REPORTS.AGING;
      
    return api.authGet(endpoint);
  },

  // Get monthly trends data
  async getMonthlyData(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.REPORTS.MONTHLY_DATA}?${queryParams.toString()}`
      : API_ENDPOINTS.REPORTS.MONTHLY_DATA;
      
    return api.authGet(endpoint);
  },

  // Export report data
  async exportReport(type, filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `${API_ENDPOINTS.REPORTS.EXPORT(type)}?${queryParams.toString()}`
      : API_ENDPOINTS.REPORTS.EXPORT(type);
      
    return api.authGet(endpoint);
  },

  // Get customer performance report
  async getCustomerPerformanceReport(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `/api/reports/customer-performance?${queryParams.toString()}`
      : '/api/reports/customer-performance';
      
    return api.authGet(endpoint);
  },

  // Get revenue analysis report
  async getRevenueAnalysisReport(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `/api/reports/revenue-analysis?${queryParams.toString()}`
      : '/api/reports/revenue-analysis';
      
    return api.authGet(endpoint);
  },

  // Get tax summary report
  async getTaxSummaryReport(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const endpoint = queryParams.toString() 
      ? `/api/reports/tax-summary?${queryParams.toString()}`
      : '/api/reports/tax-summary';
      
    return api.authGet(endpoint);
  },
};
