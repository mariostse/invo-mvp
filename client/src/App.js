import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Account from './pages/Account';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import InvoiceDesigner from './pages/InvoiceDesigner';
import InvoiceCreatorSplitScreen from './pages/InvoiceCreatorSplitScreen';
import InvoiceCreationTestPage from './pages/InvoiceCreationTestPage';
import Invoices from './pages/Invoices';
import InvoiceDetail from './pages/InvoiceDetail';
import InvoiceEdit from './pages/InvoiceEdit';
import TemplateCustomization from './pages/TemplateCustomization';
import CustomerListPage from './pages/CustomerListPage';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider } from './contexts/AuthContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { CompanyProvider } from './contexts/CompanyContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import { InvoiceProvider } from './contexts/InvoiceContext';
import { CurrencySyncProvider } from './components/CurrencySyncProvider';
import ProtectedRoute from './components/ProtectedRoute';
import NewLayout from './components/NewLayout';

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
        <CompanyProvider>
          <CurrencyProvider>
            <CurrencySyncProvider>
              <UserProfileProvider>
                <InvoiceProvider>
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
                          <InvoiceDesigner />
                        </ProtectedRoute>
                      } />
                      <Route path="/customers" element={
                        <ProtectedRoute>
                          <NewLayout>
                            <CustomerListPage />
                          </NewLayout>
                        </ProtectedRoute>
                      } />
                      <Route path="/invoices" element={
                        <ProtectedRoute>
                          <Invoices />
                        </ProtectedRoute>
                      } />
                      <Route path="/invoices/new" element={
                        <ProtectedRoute>
                          <InvoiceDesigner />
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
                      <Route path="/designer" element={
                        <ProtectedRoute>
                          <InvoiceDesigner />
                        </ProtectedRoute>
                      } />
                      <Route path="/split-screen" element={
                        <ProtectedRoute>
                          <InvoiceCreatorSplitScreen />
                        </ProtectedRoute>
                      } />
                      <Route path="/templates" element={
                        <ProtectedRoute>
                          <TemplateCustomization />
                        </ProtectedRoute>
                      } />
                      <Route path="/account" element={
                        <ProtectedRoute>
                          <Account />
                        </ProtectedRoute>
                      } />
                    </Routes>
                  </div>
                </Router>
                </InvoiceProvider>
              </UserProfileProvider>
            </CurrencySyncProvider>
          </CurrencyProvider>
        </CompanyProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
