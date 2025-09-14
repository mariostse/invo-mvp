import { api } from '../../../common/utils/api';
import { API_ENDPOINTS } from '../../../common/constants';

// Authentication service
export const authService = {
  // Login user
  async login(email, password) {
    return api.post(API_ENDPOINTS.AUTH.LOGIN, { email, password });
  },

  // Register user
  async register(userData) {
    return api.post(API_ENDPOINTS.AUTH.REGISTER, userData);
  },

  // Logout user
  async logout() {
    return api.authPost(API_ENDPOINTS.AUTH.LOGOUT);
  },

  // Validate token
  async validateToken() {
    return api.authGet(API_ENDPOINTS.AUTH.VALIDATE);
  },

  // Forgot password
  async forgotPassword(email) {
    return api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  // Reset password
  async resetPassword(token, password) {
    return api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, password });
  },

  // Get user profile
  async getProfile() {
    return api.authGet(API_ENDPOINTS.USERS.PROFILE);
  },

  // Update user profile
  async updateProfile(updates) {
    return api.authPut(API_ENDPOINTS.USERS.PROFILE, updates);
  },

  // Google OAuth login
  async googleLogin() {
    // Redirect to backend Google OAuth endpoint
    window.location.href = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/google`;
  },

  // Handle Google OAuth callback
  async handleGoogleCallback() {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/google/callback`);
      const data = await response.json();
      
      if (data.token) {
        localStorage.setItem('authToken', data.token);
        return { success: true, user: data.user, token: data.token };
      }
      
      throw new Error(data.error || 'Google authentication failed');
    } catch (error) {
      throw new Error(error.message || 'Google authentication failed');
    }
  },

  // Change password
  async changePassword(currentPassword, newPassword) {
    return api.authPut(API_ENDPOINTS.USERS.CHANGE_PASSWORD, { 
      currentPassword, 
      newPassword 
    });
  }
};
