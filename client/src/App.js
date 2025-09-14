import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './pages/Dashboard';
import Account from './pages/Account';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Customers from './pages/Customers';
import CustomerProfile from './pages/CustomerProfile';
import CreateCustomer from './pages/CreateCustomer';
import InvoiceDesigner from './pages/InvoiceDesigner';
import InvoiceCreatorSplitScreen from './pages/InvoiceCreatorSplitScreen';
import InvoiceCreationTestPage from './pages/InvoiceCreationTestPage';
import Invoices from './pages/Invoices';
import InvoiceDetail from './pages/InvoiceDetail';
import InvoiceEdit from './pages/InvoiceEdit';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import EmailTemplateManagement from './pages/EmailTemplateManagement';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider } from './contexts/AuthContext';
import { CustomerProvider } from './contexts/CustomerContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { CompanyProvider } from './contexts/CompanyContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import { CurrencySyncProvider } from './components/CurrencySyncProvider';
import ProtectedRoute from './components/ProtectedRoute';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CustomerProvider>
          <CompanyProvider>
            <CurrencyProvider>
              <CurrencySyncProvider>
                <UserProfileProvider>
                  <Router>
            <div className="min-h-screen bg-background text-foreground">
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                
                {/* Protected Routes */}
                <Route path="/" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/account" element={
                  <ProtectedRoute>
                    <Account />
                  </ProtectedRoute>
                } />
                <Route path="/customers" element={
                  <ProtectedRoute>
                    <Customers />
                  </ProtectedRoute>
                } />
        <Route path="/customers/:id" element={
          <ProtectedRoute>
            <CustomerProfile />
          </ProtectedRoute>
        } />
        <Route path="/customers/new" element={
          <ProtectedRoute>
            <CreateCustomer />
          </ProtectedRoute>
        } />
                <Route path="/payments" element={
                  <ProtectedRoute>
                    <Payments />
                  </ProtectedRoute>
                } />
                <Route path="/reports" element={
                  <ProtectedRoute>
                    <Reports />
                  </ProtectedRoute>
                } />
                <Route path="/invoices" element={
                  <ProtectedRoute>
                    <Invoices />
                  </ProtectedRoute>
                } />
                <Route path="/invoices/new" element={
                  <ProtectedRoute>
                    <InvoiceCreatorSplitScreen />
                  </ProtectedRoute>
                } />
                <Route path="/invoices/test" element={
                  <ProtectedRoute>
                    <InvoiceCreationTestPage />
                  </ProtectedRoute>
                } />
                <Route path="/invoices/:id" element={
                  <ProtectedRoute>
                    <InvoiceDetail />
                  </ProtectedRoute>
                } />
                <Route path="/invoices/:id/edit" element={
                  <ProtectedRoute>
                    <InvoiceEdit />
                  </ProtectedRoute>
                } />
                <Route path="/email-templates" element={
                  <ProtectedRoute>
                    <EmailTemplateManagement />
                  </ProtectedRoute>
                } />
              </Routes>
            </div>
                  </Router>
                </UserProfileProvider>
              </CurrencySyncProvider>
            </CurrencyProvider>
        </CompanyProvider>
      </CustomerProvider>
    </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
