import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-lime-400 to-lime-500 rounded-2xl mb-8 shadow-lg shadow-lime-500/25">
            <span className="text-2xl font-bold text-gray-900">I</span>
          </div>
          
          {/* Auth Loading Skeleton */}
          <div className="space-y-4 animate-pulse">
            <div className="h-4 w-32 bg-gray-600 rounded mx-auto"></div>
            <div className="h-4 w-48 bg-gray-600 rounded mx-auto"></div>
            <div className="h-4 w-24 bg-gray-600 rounded mx-auto"></div>
          </div>
          
          <p className="text-gray-400 mt-6">Authenticating...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render children if authenticated
  return children;
};

export default ProtectedRoute;
