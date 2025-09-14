import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../features/auth/services/authService';
import { STORAGE_KEYS } from '../common/constants';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN));
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if token exists and validate it on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      
              if (storedToken) {
          try {
            // Validate token with backend
            const userData = await authService.validateToken();
            setUser(userData.user);
            setToken(storedToken);
            setIsAuthenticated(true);
          } catch (error) {
            console.error('Token validation error:', error);
            localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
            setToken(null);
            setIsAuthenticated(false);
          }
        }
      
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      
      const data = await authService.login(email, password);
      const { user: userData, token: authToken } = data;
      
      // Store token and user data
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, authToken);
      setToken(authToken);
      setUser(userData);
      setIsAuthenticated(true);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: error.message || 'Login failed. Please check your credentials.' 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      setLoading(true);
      
      const data = await authService.register(userData);
      const { user: newUser, token: authToken } = data;
      
      // Store token and user data
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, authToken);
      setToken(authToken);
      setUser(newUser);
      setIsAuthenticated(true);
      
      return { success: true, user: newUser };
    } catch (error) {
      console.error('Registration error:', error);
      return { 
        success: false, 
        error: error.message || 'Registration failed. Please try again.' 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // Call logout endpoint if token exists
      if (token) {
        await authService.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all auth data
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
    }
  }, [token]);

  const updateProfile = useCallback(async (updates) => {
    try {
      const data = await authService.updateProfile(updates);
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Profile update error:', error);
      return { 
        success: false, 
        error: error.message || 'Profile update failed.' 
      };
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      const data = await authService.changePassword(currentPassword, newPassword);
      return { success: true, message: data.message || 'Password changed successfully.' };
    } catch (error) {
      console.error('Password change error:', error);
      return { 
        success: false, 
        error: error.message || 'Password change failed.' 
      };
    }
  }, []);

  const forgotPassword = useCallback(async (email) => {
    try {
      const data = await authService.forgotPassword(email);
      return { success: true, message: data.message || 'Password reset email sent.' };
    } catch (error) {
      console.error('Forgot password error:', error);
      return { 
        success: false, 
        error: error.message || 'Failed to send reset email.' 
      };
    }
  }, []);

  const resetPassword = useCallback(async (resetToken, newPassword) => {
    try {
      const data = await authService.resetPassword(resetToken, newPassword);
      return { success: true, message: data.message || 'Password reset successful.' };
    } catch (error) {
      console.error('Reset password error:', error);
      return { 
        success: false, 
        error: error.message || 'Password reset failed.' 
      };
    }
  }, []);

  const googleLogin = useCallback(async () => {
    try {
      await authService.googleLogin();
      return { success: true };
    } catch (error) {
      console.error('Google login error:', error);
      return { 
        success: false, 
        error: error.message || 'Google login failed.' 
      };
    }
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    googleLogin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
