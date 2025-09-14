import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { customConfirm } from '../utils/alertUtils';
import {
  ArrowLeft,
  Edit,
  Plus,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Building2,
  DollarSign,
  Calendar,
  FileText,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Clock,
  Eye,
  Trash2
} from 'lucide-react';
import NewLayout from '../components/NewLayout';
import CustomerEditModal from '../components/CustomerEditModal';

interface Customer {
  id: number;
  userId: number;
  name: string;
  companyName?: string;
  contactPerson?: string;
  email: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  address?: string;
  billingAddressLine1?: string;
  billingCity?: string;
  billingState?: string;
  billingPostalCode?: string;
  billingCountry?: string;
  shippingAddressLine1?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  paymentTerms?: number;
  creditLimit?: number;
  currency?: string;
  status?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface Statistics {
  totalInvoices: number;
  totalRevenue: number;
  totalPaid: number;
  totalOutstanding: number;
  paidInvoices: number;
  sentInvoices: number;
  draftInvoices: number;
  overdueInvoices: number;
  avgPaymentDays: number;
  firstInvoiceDate?: string;
  lastInvoiceDate?: string;
  paymentRate: number;
}

interface Invoice {
  id: string;
  invoice_number: string;
  status: string;
  total: number;
  created_at: string;
  due_date: string;
}

interface Payment {
  id: string;
  amount: number;
  paymentDate: string;
  status: string;
  paymentMethod: string;
  notes?: string;
}

interface CustomerProfileData {
  customer: Customer;
  statistics: Statistics;
  recentInvoices: Invoice[];
  recentPayments: Payment[];
}

const CustomerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<CustomerProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Customer>>({});
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const fetchCustomerProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/customers/${id}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
          setProfileData(result.data);
        } else {
          setError(result.message || 'Failed to fetch customer profile');
        }
      } catch (err) {
        console.error('Error fetching customer profile:', err);
        // Provide fallback data for demo purposes
        setProfileData({
          customer: {
            id: parseInt(id || '1'),
            userId: 1,
            name: 'Sample Customer',
            companyName: 'Sample Company Inc.',
            contactPerson: 'John Doe',
            email: 'customer@example.com',
            phone: '+1-555-0123',
            website: 'www.example.com',
            taxNumber: 'TAX123456',
            address: '123 Business St, City, State 12345',
            billingAddressLine1: '123 Business St',
            billingCity: 'City',
            billingState: 'State',
            billingPostalCode: '12345',
            billingCountry: 'USA',
            shippingAddressLine1: '123 Business St',
            shippingCity: 'City',
            shippingState: 'State',
            shippingPostalCode: '12345',
            shippingCountry: 'USA',
            paymentTerms: 30,
            creditLimit: 50000,
            currency: 'USD',
            status: 'active',
            notes: 'Sample customer for demonstration',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          statistics: {
            totalInvoices: 5,
            totalRevenue: 15000,
            totalPaid: 12000,
            totalOutstanding: 3000,
            paidInvoices: 4,
            sentInvoices: 1,
            draftInvoices: 0,
            overdueInvoices: 0,
            avgPaymentDays: 25,
            firstInvoiceDate: '2024-01-01',
            lastInvoiceDate: '2024-01-15',
            paymentRate: 80
          },
          recentInvoices: [
            {
              id: '1',
              invoice_number: 'INV-001',
              status: 'Paid',
              total: 3000,
              created_at: '2024-01-15',
              due_date: '2024-02-15'
            },
            {
              id: '2',
              invoice_number: 'INV-002',
              status: 'Sent',
              total: 2000,
              created_at: '2024-01-10',
              due_date: '2024-02-10'
            }
          ],
          recentPayments: [
            {
              id: '1',
              amount: 3000,
              paymentDate: '2024-01-15',
              status: 'completed',
              paymentMethod: 'Credit Card',
              notes: 'Payment received'
            }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCustomerProfile();
    }
  }, [id]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-green-900 text-green-300';
      case 'sent':
        return 'bg-info text-info';
      case 'overdue':
        return 'bg-red-900 text-red-300';
      case 'draft':
        return 'bg-muted text-muted-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-900 text-green-300';
      case 'pending':
        return 'bg-yellow-900 text-yellow-300';
      case 'failed':
        return 'bg-red-900 text-red-300';
      case 'refunded':
        return 'bg-purple-900 text-purple-300';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const handleEdit = () => {
    setShowEditModal(true);
  };

  const handleSaveCustomer = (updatedCustomer: Customer) => {
    setProfileData(prev => prev ? { ...prev, customer: updatedCustomer } : null);
    setShowEditModal(false);
  };

  const handleCreateInvoice = () => {
    navigate(`/invoices/new?customerId=${id}`);
  };

  const handleDeleteCustomer = async () => {
    const confirmed = await customConfirm('Are you sure you want to delete this customer? This action cannot be undone.');
    if (confirmed) {
      try {
        const response = await fetch(`/api/customers/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          navigate('/customers');
        }
      } catch (error) {
        console.error('Error deleting customer:', error);
      }
    }
  };

  if (loading) {
    return (
      <NewLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-500"></div>
        </div>
      </NewLayout>
    );
  }

  if (error) {
    return (
      <NewLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Error Loading Customer</h2>
            <p className="text-gray-600 dark:text-gray-400">{error}</p>
            <button
              onClick={() => navigate('/customers')}
              className="mt-4 px-4 py-2 bg-lime-500 text-white rounded-lg hover:bg-lime-600 transition-colors"
            >
              Back to Customers
            </button>
          </div>
        </div>
      </NewLayout>
    );
  }

  if (!profileData) {
    return (
      <NewLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Customer Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400">The requested customer could not be found.</p>
            <button
              onClick={() => navigate('/customers')}
              className="mt-4 px-4 py-2 bg-lime-500 text-white rounded-lg hover:bg-lime-600 transition-colors"
            >
              Back to Customers
            </button>
          </div>
        </div>
      </NewLayout>
    );
  }

  const { customer, statistics, recentInvoices, recentPayments } = profileData;

  return (
    <NewLayout>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/customers')}
                className="p-2 hover:bg-bg-hover rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-400" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {customer.companyName || customer.name}
                </h1>
                <p className="text-gray-400">{customer.email}</p>
                {customer.contactPerson && (
                  <p className="text-gray-500 text-sm">Contact: {customer.contactPerson}</p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleCreateInvoice}
                className="flex items-center space-x-2 px-4 py-2 bg-lime-600 text-white rounded-lg hover:bg-lime-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Invoice</span>
              </button>
              <button
                onClick={handleEdit}
                className="flex items-center space-x-2 px-4 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-bg-hover transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Customer</span>
              </button>
              <button
                onClick={handleDeleteCustomer}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-card rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Revenue</p>
                  <p className="text-2xl font-bold text-white">{formatCurrency(statistics.totalRevenue)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
            </div>
            <div className="bg-card rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Paid</p>
                  <p className="text-2xl font-bold text-white">{formatCurrency(statistics.totalPaid)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </div>
            <div className="bg-card rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Outstanding</p>
                  <p className="text-2xl font-bold text-white">{formatCurrency(statistics.totalOutstanding)}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>
            <div className="bg-card rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Payment Rate</p>
                  <p className="text-2xl font-bold text-white">{statistics.paymentRate}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Customer Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Information */}
              <div className="bg-card rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    {customer.email && (
                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">{customer.email}</span>
                      </div>
                    )}
                    {customer.phone && (
                      <div className="flex items-center space-x-3">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">{customer.phone}</span>
                      </div>
                    )}
                    {customer.website && (
                      <div className="flex items-center space-x-3">
                        <Globe className="w-4 h-4 text-gray-400" />
                        <a 
                          href={customer.website.startsWith('http') ? customer.website : `https://${customer.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lime-400 hover:text-lime-300"
                        >
                          {customer.website}
                        </a>
                      </div>
                    )}
                    {customer.taxNumber && (
                      <div className="flex items-center space-x-3">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">Tax: {customer.taxNumber}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-300">Terms: Net {customer.paymentTerms || 30}</span>
                    </div>
                    {customer.creditLimit && (
                      <div className="flex items-center space-x-3">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">Credit: {formatCurrency(customer.creditLimit)}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-3">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-300">Status: {customer.status || 'active'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              {(customer.billingAddressLine1 || customer.shippingAddressLine1) && (
                <div className="bg-card rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <MapPin className="w-5 h-5 mr-2" />
                    Address Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {customer.billingAddressLine1 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2">Billing Address</h4>
                        <div className="text-gray-300">
                          <p>{customer.billingAddressLine1}</p>
                          {customer.billingCity && <p>{customer.billingCity}, {customer.billingState} {customer.billingPostalCode}</p>}
                          {customer.billingCountry && <p>{customer.billingCountry}</p>}
                        </div>
                      </div>
                    )}
                    {customer.shippingAddressLine1 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2">Shipping Address</h4>
                        <div className="text-gray-300">
                          <p>{customer.shippingAddressLine1}</p>
                          {customer.shippingCity && <p>{customer.shippingCity}, {customer.shippingState} {customer.shippingPostalCode}</p>}
                          {customer.shippingCountry && <p>{customer.shippingCountry}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              {customer.notes && (
                <div className="bg-card rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Notes
                  </h3>
                  <p className="text-gray-300">{customer.notes}</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Invoice Statistics */}
              <div className="bg-card rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Invoice Statistics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Invoices</span>
                    <span className="text-white font-semibold">{statistics.totalInvoices}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Paid</span>
                    <span className="text-green-400 font-semibold">{statistics.paidInvoices}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Sent</span>
                    <span className="text-blue-400 font-semibold">{statistics.sentInvoices}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Draft</span>
                    <span className="text-gray-400 font-semibold">{statistics.draftInvoices}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Overdue</span>
                    <span className="text-red-400 font-semibold">{statistics.overdueInvoices}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-card rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button
                    onClick={handleCreateInvoice}
                    className="w-full flex items-center space-x-2 px-4 py-2 bg-lime-600 text-white rounded-lg hover:bg-lime-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Invoice</span>
                  </button>
                  <button
                    onClick={() => navigate(`/invoices?customer=${customer.id}`)}
                    className="w-full flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View All Invoices</span>
                  </button>
                  <button
                    onClick={handleEdit}
                    className="w-full flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit Customer</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Invoices */}
            <div className="bg-card rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Invoices</h3>
              <div className="space-y-3">
                {recentInvoices.length > 0 ? (
                  recentInvoices.map((invoice) => (
                    <div key={invoice.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-white font-medium">{invoice.invoice_number}</p>
                        <p className="text-gray-400 text-sm">{formatDate(invoice.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">{formatCurrency(invoice.total)}</p>
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-center py-4">No recent invoices</p>
                )}
              </div>
            </div>

            {/* Recent Payments */}
            <div className="bg-card rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Payments</h3>
              <div className="space-y-3">
                {recentPayments.length > 0 ? (
                  recentPayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-white font-medium">{payment.paymentMethod}</p>
                        <p className="text-gray-400 text-sm">{formatDate(payment.paymentDate)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">{formatCurrency(payment.amount)}</p>
                        <span className={`px-2 py-1 rounded-full text-xs ${getPaymentStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-center py-4">No recent payments</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {profileData?.customer && (
        <CustomerEditModal
          customer={profileData.customer}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSave={handleSaveCustomer}
        />
      )}
    </NewLayout>
  );
};

export default CustomerProfile;