import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useUserProfile } from '../contexts/UserProfileContext';
import { api } from '../common/utils/api';
import { 
  Plus,
  ChevronDown,
  LogOut,
  User,
  Bell,
  Search,
  X,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  Globe
} from 'lucide-react';
import { 
  DashboardIcon, 
  UsersIcon, 
  InvoiceIcon, 
  PaymentIcon, 
  ReportsIcon 
} from './icons/CustomIcons';

const FloatingTabBar = () => {
  const { user, logout } = useAuth();
  const { getDisplayName, getFirstName, getFirstNameWithInitial, getInitials, getProfilePhoto } = useUserProfile();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const dropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchRef = useRef(null);
  const notificationsRef = useRef(null);

  // Navigation items matching current structure
  const navigationTabs = [
    { 
      path: '/dashboard', 
      icon: ReportsIcon, 
      label: 'Dashboard'
    },
    { 
      path: '/customers', 
      icon: UsersIcon, 
      label: 'Customers'
    },
    { 
      path: '/invoices', 
      icon: InvoiceIcon, 
      label: 'Invoices'
    },
    { 
      path: '/payments', 
      icon: PaymentIcon, 
      label: 'Payments'
    },
    { 
      path: '/reports', 
      icon: DashboardIcon, 
      label: 'Analytics'
    }
  ];

  // Search data state
  const [searchData, setSearchData] = useState({
    customers: [],
    invoices: [],
    payments: []
  });

  // Fetch real-time notifications
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const response = await api.get('/api/notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      // Fallback to mock data for development
      setNotifications(getMockNotifications());
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Generate mock notifications based on real data patterns
  const getMockNotifications = () => {
    const now = new Date();
    const notifications = [];

    // Mock payment notifications (last 7 days)
    for (let i = 0; i < 3; i++) {
      const paymentDate = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      notifications.push({
        id: `payment_${i + 1}`,
        type: 'payment_received',
        title: 'Payment Received',
        message: `Invoice #INV-2024-${String(i + 1).padStart(3, '0')} has been paid by Customer ${i + 1}`,
        timestamp: paymentDate,
        icon: '💰',
        urgent: false,
        read: i > 0,
        amount: 1500 + (i * 500)
      });
    }

    // Mock upcoming invoice notifications (due in 1 week)
    for (let i = 0; i < 2; i++) {
      const dueDate = new Date(now.getTime() + (7 - i) * 24 * 60 * 60 * 1000);
      notifications.push({
        id: `upcoming_${i + 1}`,
        type: 'invoice_due_soon',
        title: 'Invoice Due Soon',
        message: `Invoice #INV-2024-${String(i + 10).padStart(3, '0')} is due in ${7 - i} days`,
        timestamp: new Date(now.getTime() - i * 2 * 60 * 60 * 1000), // 2 hours ago
        icon: '⏰',
        urgent: false,
        read: i > 0,
        dueDate: dueDate
      });
    }

    // Mock overdue invoice notifications
    for (let i = 0; i < 2; i++) {
      const overdueDate = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      notifications.push({
        id: `overdue_${i + 1}`,
        type: 'invoice_overdue',
        title: 'Overdue Invoice',
        message: `Invoice #INV-2024-${String(i + 20).padStart(3, '0')} is ${i + 1} day${i > 0 ? 's' : ''} overdue`,
        timestamp: new Date(now.getTime() - i * 3 * 60 * 60 * 1000), // 3 hours ago
        icon: '⚠️',
        urgent: true,
        read: i > 0,
        overdueDays: i + 1
      });
    }

    return notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  // Calculate time ago
  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - new Date(timestamp);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  // Initialize notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Function to mark notification as read
  const markNotificationAsRead = (notificationId) => {
    // In a real app, this would update the backend
    console.log(`Marking notification ${notificationId} as read`);
  };
  const [searchLoading, setSearchLoading] = useState(false);

  // Fetch search data from API
  const fetchSearchData = async () => {
    console.log('Fetching search data...');
    setSearchLoading(true);
    try {
      // Try to fetch customers
      try {
        const customersResult = await api.get('/customers?limit=100&includeAnalytics=false');
        console.log('Customers response:', customersResult);
        if (customersResult.success) {
          // Handle different possible response structures
          const customerData = customersResult.data?.customers || customersResult.data || [];
          setSearchData(prev => ({
            ...prev,
            customers: Array.isArray(customerData) ? customerData : []
          }));
        }
      } catch (customerError) {
        console.error('Customer fetch error:', customerError);
      }

      // Try to fetch invoices
      try {
        const invoicesResult = await api.get('/invoices?limit=100');
        if (invoicesResult.success) {
          // Handle different possible response structures
          const invoiceData = invoicesResult.data?.invoices || invoicesResult.data || [];
          setSearchData(prev => ({
            ...prev,
            invoices: Array.isArray(invoiceData) ? invoiceData : []
          }));
        }
      } catch (invoiceError) {
        console.error('Invoice fetch error:', invoiceError);
      }

      // Try to fetch payments
      try {
        const paymentsResult = await api.get('/payments?limit=100');
        if (paymentsResult.success) {
          // Handle different possible response structures
          const paymentData = paymentsResult.data?.payments || paymentsResult.data || [];
          setSearchData(prev => ({
            ...prev,
            payments: Array.isArray(paymentData) ? paymentData : []
          }));
        }
      } catch (paymentError) {
        console.error('Payment fetch error:', paymentError);
      }

      // Fallback to mock data if no API data is available
      const currentData = searchData;
      const hasCustomers = Array.isArray(currentData.customers) && currentData.customers.length > 0;
      const hasInvoices = Array.isArray(currentData.invoices) && currentData.invoices.length > 0;
      const hasPayments = Array.isArray(currentData.payments) && currentData.payments.length > 0;
      
      if (!hasCustomers && !hasInvoices && !hasPayments) {
        console.log('Using fallback mock data');
        setSearchData({
          customers: [
            { id: 1, name: 'Acme Corporation', email: 'billing@acme.com', phone: '+1-555-0101', address: '123 Business St, New York, NY 10001', website: 'www.acme.com' },
            { id: 2, name: 'TechStart Inc', email: 'accounts@techstart.com', phone: '+1-555-0102', address: '456 Innovation Ave, San Francisco, CA 94105', website: 'www.techstart.com' },
            { id: 3, name: 'Global Solutions Ltd', email: 'finance@globalsolutions.com', phone: '+1-555-0103', address: '789 Global Way, London, UK', website: 'www.globalsolutions.com' },
            { id: 4, name: 'TechCorp Solutions', email: 'john.smith@techcorp.com', phone: '+1-555-0104', address: '321 Tech Blvd, Austin, TX 78701', website: 'www.techcorp.com' },
            { id: 5, name: 'Global Marketing Agency', email: 'sarah.j@globalmarketing.com', phone: '+1-555-0105', address: '654 Marketing St, Chicago, IL 60601', website: 'www.globalmarketing.com' }
          ],
          invoices: [
            { id: 1, invoice_number: 'INV-001', customer: { name: 'Acme Corporation', email: 'billing@acme.com' }, total: 1500, status: 'Paid', created_at: '2024-01-15' },
            { id: 2, invoice_number: 'INV-002', customer: { name: 'TechStart Inc', email: 'accounts@techstart.com' }, total: 2500, status: 'Sent', created_at: '2024-01-16' },
            { id: 3, invoice_number: 'INV-003', customer: { name: 'Global Solutions Ltd', email: 'finance@globalsolutions.com' }, total: 3200, status: 'Overdue', created_at: '2024-01-17' }
          ],
          payments: [
            { id: 1, invoice: { invoice_number: 'INV-001' }, customer: { name: 'Acme Corporation', email: 'billing@acme.com' }, amount: 1500, payment_method: 'Credit Card', status: 'Completed', payment_date: '2024-01-15' },
            { id: 2, invoice: { invoice_number: 'INV-002' }, customer: { name: 'TechStart Inc', email: 'accounts@techstart.com' }, amount: 2500, payment_method: 'Bank Transfer', status: 'Pending', payment_date: '2024-01-16' }
          ]
        });
      }

    } catch (error) {
      console.error('Error fetching search data:', error);
    } finally {
      console.log('Search data fetch completed');
      setSearchLoading(false);
    }
  };

  // Load search data on component mount
  useEffect(() => {
    fetchSearchData();
  }, []);

  // Search functionality
  const performSearch = (query) => {
    console.log('Performing search for:', query);
    console.log('Search data:', searchData);
    
    if (!query.trim()) {
      setSearchSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const results = [];
    const lowerQuery = query.toLowerCase();

    // Search customers - comprehensive search across multiple fields
    (searchData.customers || []).forEach(customer => {
      const searchFields = [
        customer.name,
        customer.email,
        customer.address,
        customer.phone,
        customer.website,
        customer.taxNumber,
        customer.notes
      ].filter(Boolean); // Remove null/undefined values

      const matches = searchFields.some(field => 
        field.toLowerCase().includes(lowerQuery)
      );

      if (matches) {
        results.push({
          type: 'customer',
          id: customer.id,
          title: customer.name,
          subtitle: customer.email,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          website: customer.website,
          icon: UsersIcon,
          action: () => navigate(`/customers/${customer.id}`)
        });
      }
    });

    // Search invoices - comprehensive search
    (searchData.invoices || []).forEach(invoice => {
      const searchFields = [
        invoice.invoice_number,
        invoice.status,
        invoice.notes,
        invoice.customer?.name,
        invoice.customer?.email,
        invoice.total?.toString()
      ].filter(Boolean);

      const matches = searchFields.some(field => 
        field.toLowerCase().includes(lowerQuery)
      );

      if (matches) {
        results.push({
          type: 'invoice',
          id: invoice.id,
          title: invoice.invoice_number,
          subtitle: invoice.customer ? invoice.customer.name : 'Unknown Customer',
          amount: invoice.total,
          status: invoice.status,
          date: invoice.created_at,
          customerEmail: invoice.customer?.email,
          icon: InvoiceIcon,
          action: () => navigate(`/invoices/${invoice.id}`)
        });
      }
    });

    // Search payments - comprehensive search
    (searchData.payments || []).forEach(payment => {
      const searchFields = [
        payment.invoice?.invoice_number,
        payment.payment_method,
        payment.status,
        payment.notes,
        payment.customer?.name,
        payment.customer?.email,
        payment.amount?.toString()
      ].filter(Boolean);

      const matches = searchFields.some(field => 
        field.toLowerCase().includes(lowerQuery)
      );

      if (matches) {
        results.push({
          type: 'payment',
          id: payment.id,
          title: payment.invoice ? payment.invoice.invoice_number : 'Payment',
          subtitle: payment.customer ? payment.customer.name : 'Unknown Customer',
          amount: payment.amount,
          method: payment.payment_method,
          status: payment.status,
          date: payment.payment_date,
          customerEmail: payment.customer?.email,
          icon: PaymentIcon,
          action: () => navigate(`/payments`)
        });
      }
    });

    setSearchSuggestions(results.slice(0, 8)); // Limit to 8 results
    setShowSuggestions(true);
    console.log('Search results:', results.slice(0, 8));
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    performSearch(query);
  };

  // Handle search expansion
  const handleSearchClick = () => {
    setIsSearchExpanded(true);
    setShowSuggestions(true);
    // Refresh data when opening search
    fetchSearchData();
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  // Handle search collapse
  const handleSearchClose = () => {
    setIsSearchExpanded(false);
    setSearchQuery('');
    setSearchSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    suggestion.action();
    handleSearchClose();
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
        setIsSearchExpanded(false);
        setSearchQuery('');
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Set active tab based on current location
  useEffect(() => {
    const currentPath = location.pathname;
    if (currentPath === '/' || currentPath === '/dashboard') {
      setActiveTab('/dashboard');
    } else if (currentPath.startsWith('/invoices')) {
      setActiveTab('/invoices');
    } else if (currentPath.startsWith('/customers')) {
      setActiveTab('/customers');
    } else if (currentPath.startsWith('/payments')) {
      setActiveTab('/payments');
    } else if (currentPath.startsWith('/reports')) {
      setActiveTab('/reports');
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const displayName = getFirstNameWithInitial();
  const profilePhoto = getProfilePhoto();

  return (
    <>
      {/* Desktop Floating Tab Bar */}
      <div className="hidden md:block fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex items-center space-x-4">
          {/* Main Navigation Bar */}
            <motion.div 
              className="backdrop-blur-xl px-0.5 py-1.5 border border-white/10"
              style={{
                background: 'rgba(8, 15, 23, 0.6)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                borderRadius: '9999px',
                height: '56px',
                minHeight: '56px'
              }}
          >
          <div className="flex items-center space-x-0.5" style={{ height: '100%', alignItems: 'center', paddingRight: '8px' }}>
          {/* Logo */}
          <div className="flex items-center px-2 py-1.5">
            <motion.div 
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer relative"
              style={{
                background: 'rgba(167, 238, 67, 0.15)',
                border: '1px solid rgba(167, 238, 67, 0.3)'
              }}
              onClick={() => navigate('/dashboard')}
            >
              <span 
                className="font-medium text-xs"
                style={{ 
                  color: '#96ff01'
                }}
              >
                invo
              </span>
            </motion.div>
          </div>

          {/* Divider */}
          <div className="h-6 w-px bg-white/20"></div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 p-1" style={{ height: '40px', alignItems: 'center' }}>
            {navigationTabs.map((tab) => (
              <div key={tab.path} className="relative">
                   <motion.button
                     onClick={() => navigate(tab.path)}
                     className={`group flex items-center space-x-2 px-4 py-2 rounded-[20px] text-sm font-medium transition-all duration-200 border ${
                       activeTab === tab.path
                         ? 'border-[#a7ee43]/50 text-[#a7ee43]'
                         : 'border-transparent text-white hover:border-white/30'
                     }`}
                     style={{
                       background: activeTab === tab.path ? 'rgba(167, 238, 67, 0.12)' : 'transparent',
                       backdropFilter: activeTab === tab.path ? 'blur(20px)' : 'none',
                       WebkitBackdropFilter: activeTab === tab.path ? 'blur(20px)' : 'none',
                       boxShadow: activeTab === tab.path 
                         ? 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.1)' 
                         : 'none',
                       height: '36px',
                       minWidth: 'fit-content',
                       flexShrink: 0
                     }}
                   >
                  <tab.icon 
                    size={16} 
                    className={activeTab === tab.path ? 'text-[#a7ee43]' : 'icon-muted'} 
                  />
                  <span className="hidden lg:block" style={{ 
                    textShadow: 'none',
                    WebkitTextStroke: 'none',
                    textStroke: 'none'
                  }}>{tab.label}</span>
                </motion.button>

            </div>
          ))}
          </div>

          {/* Expandable Search */}
          <div className="relative" ref={searchRef}>
            <motion.div
              className="flex items-center"
              animate={{
                width: isSearchExpanded ? 220 : 32,
                transition: { duration: 0.3, ease: "easeInOut" }
              }}
            >
              {!isSearchExpanded ? (
                <motion.button
                  onClick={handleSearchClick}
                  className="flex items-center justify-center w-8 h-8 text-gray-500 rounded-full border border-transparent hover:border-white/30 transition-all duration-300"
                >
                  <Search className="w-4 h-4 text-white" />
                </motion.button>
              ) : (
                <motion.div
                  className="flex items-center space-x-2 px-3 py-2 rounded-full"
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <Search className="w-4 h-4 text-white" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search customers, invoices, payments..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="bg-transparent text-white placeholder-gray-400 text-sm outline-none flex-1 min-w-0 focus:outline-none focus:ring-0 focus:border-transparent"
                    style={{ border: 'none', boxShadow: 'none' }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        handleSearchClose();
                      }
                    }}
                  />
                  <button
                    onClick={handleSearchClose}
                    className="flex items-center justify-center w-5 h-5 text-gray-400 rounded-full"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              )}
            </motion.div>

            {/* Search Suggestions */}
            <AnimatePresence>
              {showSuggestions && (
                searchLoading ? (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full mt-2 left-0 right-0 rounded-xl shadow-xl border py-4 z-50"
                    style={{
                      background: 'rgba(8, 15, 23, 0.98)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(20px)',
                      minWidth: '400px'
                    }}
                  >
                    <div className="flex items-center justify-center space-x-2 text-gray-400">
                      <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Loading search results...</span>
                    </div>
                  </motion.div>
                ) : searchSuggestions.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full mt-2 left-0 right-0 rounded-xl shadow-xl border py-2 z-50 max-h-96 overflow-y-auto"
                  style={{
                    background: 'rgba(8, 15, 23, 0.98)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(20px)',
                    minWidth: '400px'
                  }}
                >
                  {searchSuggestions.map((suggestion, index) => (
                    <motion.button
                      key={`${suggestion.type}-${suggestion.id}`}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-left"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center">
                          <suggestion.icon className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-white truncate">
                            {suggestion.title}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300 capitalize">
                            {suggestion.type}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 truncate">
                          {suggestion.subtitle}
                        </div>
                        {suggestion.email && (
                          <div className="flex items-center space-x-1 mt-1">
                            <Mail className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-500">{suggestion.email}</span>
                          </div>
                        )}
                        {suggestion.phone && (
                          <div className="flex items-center space-x-1 mt-1">
                            <Phone className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-500">{suggestion.phone}</span>
                          </div>
                        )}
                        {suggestion.address && (
                          <div className="flex items-center space-x-1 mt-1">
                            <MapPin className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-500 truncate">{suggestion.address}</span>
                          </div>
                        )}
                        {suggestion.website && (
                          <div className="flex items-center space-x-1 mt-1">
                            <Globe className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-500">{suggestion.website}</span>
                          </div>
                        )}
                        {suggestion.amount && (
                          <div className="flex items-center space-x-1 mt-1">
                            <DollarSign className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-500">${suggestion.amount}</span>
                          </div>
                        )}
                        {suggestion.status && (
                          <div className="flex items-center space-x-1 mt-1">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              suggestion.status === 'Paid' ? 'bg-green-900 text-green-300' :
                              suggestion.status === 'Sent' ? 'bg-blue-900 text-blue-300' :
                              suggestion.status === 'Overdue' ? 'bg-red-900 text-red-300' :
                              suggestion.status === 'Draft' ? 'bg-gray-700 text-gray-300' :
                              'bg-gray-700 text-gray-300'
                            }`}>
                              {suggestion.status}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
                ) : searchQuery.trim() === '' ? (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full mt-2 left-0 right-0 rounded-xl shadow-xl border py-4 z-50"
                    style={{
                      background: 'rgba(8, 15, 23, 0.98)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(20px)',
                      minWidth: '400px'
                    }}
                  >
                    <div className="text-center text-gray-400">
                      <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Start typing to search customers, invoices, and payments</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full mt-2 left-0 right-0 rounded-xl shadow-xl border py-4 z-50"
                    style={{
                      background: 'rgba(8, 15, 23, 0.98)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(20px)',
                      minWidth: '400px'
                    }}
                  >
                    <div className="text-center text-gray-400">
                      <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No results found for "{searchQuery}"</p>
                    </div>
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </div>

          {/* Notifications */}
          <div className="relative mr-2" ref={notificationsRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex items-center justify-center w-8 h-8 text-gray-500 rounded-full border border-transparent hover:border-white transition-all duration-200"
            >
              <Bell className="w-4 h-4 text-white" />
              {/* Notification badge - only show when there are unread notifications */}
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>
              )}
            </button>

            {/* Notifications Dropdown */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full mt-2 right-0 rounded-xl shadow-xl border py-3 min-w-[320px] z-50"
                  style={{
                    background: 'rgba(8, 15, 23, 0.95)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                  }}
                >
                  {/* Header */}
                  <div className="px-4 py-2 border-b" style={{ borderBottomColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-white font-semibold text-sm">Notifications</h3>
                      <button 
                        onClick={() => setShowNotifications(false)}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`px-4 py-3 border-b hover:bg-white/5 transition-colors cursor-pointer ${
                          notification.urgent ? 'bg-red-500/10' : ''
                        } ${!notification.read ? 'bg-blue-500/5' : ''}`}
                        style={{ borderBottomColor: 'rgba(255, 255, 255, 0.05)' }}
                        onClick={() => {
                          // Mark as read and handle notification click
                          markNotificationAsRead(notification.id);
                          setShowNotifications(false);
                        }}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="text-lg">{notification.icon}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className={`text-sm font-medium ${
                                notification.urgent ? 'text-red-400' : 'text-white'
                              }`}>
                                {notification.title}
                              </h4>
                              <div className="flex items-center space-x-2">
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                                <span className="text-xs text-gray-400">{getTimeAgo(notification.timestamp)}</span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-300 mt-1">{notification.message}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2 border-t" style={{ borderTopColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <button 
                      className="w-full text-center text-sm text-[#a7ee43] hover:text-[#96ff01] transition-colors"
                      onClick={() => {
                        setShowNotificationsModal(true);
                        setShowNotifications(false);
                      }}
                    >
                      View All Notifications
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>
          </motion.div>

          {/* Profile Dropdown - Outside Main Bar */}
          <div className="relative mr-2" ref={profileDropdownRef}>
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center space-x-3 px-4 py-2 rounded-full transition-all duration-300 relative group border border-transparent hover:border-[#a7ee43]/60"
              style={{
                background: 'rgba(167, 238, 67, 0.12)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.1)',
                height: '56px'
              }}
              onMouseEnter={(e) => {
                e.target.style.boxShadow = 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.1), 0 0 4px rgba(167, 238, 67, 0.3), 0 0 8px rgba(167, 238, 67, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.target.style.boxShadow = 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 group-hover:border-[#a7ee43]/50 relative overflow-hidden"
                style={{
                  background: 'rgba(167, 238, 67, 0.16)',
                  border: '1px solid rgba(167, 238, 67, 0.25)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 2px 8px rgba(167, 238, 67, 0.15)'
                }}
              >
                {profilePhoto ? (
                  <img 
                    src={profilePhoto} 
                    alt="Profile" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white text-sm font-semibold">
                    {getInitials()}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium text-white hidden xl:block max-w-20 truncate">
                {displayName}
              </span>
              <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${showProfileDropdown ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown Menu */}
            <AnimatePresence>
              {showProfileDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full mt-3 right-0 rounded-2xl shadow-2xl border py-3 min-w-[220px] z-50"
                  style={{
                    background: 'rgba(8, 15, 23, 0.85)',
                    borderColor: 'rgba(150, 255, 1, 0.15)',
                    backdropFilter: 'blur(30px)',
                    WebkitBackdropFilter: 'blur(30px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <div className="px-4 py-4 border-b" style={{ borderBottomColor: 'rgba(150, 255, 1, 0.1)' }}>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-14 h-14 rounded-full flex items-center justify-center overflow-hidden"
                        style={{
                          background: 'rgba(150, 255, 1, 0.15)',
                          border: '1px solid rgba(150, 255, 1, 0.2)',
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)',
                          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                        }}
                      >
                        {profilePhoto ? (
                          <img 
                            src={profilePhoto} 
                            alt="Profile" 
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-semibold text-xl">
                            {getInitials()}
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{displayName}</div>
                        <div className="text-sm text-gray-300">{user?.email}</div>
                      </div>
                    </div>
                  </div>
                  
                  <Link
                    to="/account"
                    onClick={() => setShowProfileDropdown(false)}
                    className="flex items-center space-x-3 px-4 py-3 text-sm text-white hover:bg-[#96ff01]/10 transition-all duration-200 rounded-lg mx-2"
                  >
                    <User className="w-4 h-4 text-[#96ff01]" />
                    <span>Account Settings</span>
                  </Link>
                  
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-sm text-white hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 rounded-lg mx-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        <div 
          className="backdrop-blur-xl border-t px-3 py-2"
          style={{
            background: 'rgba(14, 20, 27, 0.85)',
            borderTopColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '9999px 9999px 0 0'
          }}
        >
          <div className="flex items-center justify-around">
            {navigationTabs.map((tab) => (
              <motion.button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`relative flex flex-col items-center space-y-1 px-3 py-2 rounded-[20px] text-xs font-medium transition-colors ${
                  activeTab === tab.path
                    ? 'text-white bg-[rgba(150,255,1,0.4)] border-[rgba(150,255,1,0.7)] selected-lime'
                    : 'text-white'
                }`}
                layout
              >
                <tab.icon 
                  size={16} 
                  className={activeTab === tab.path ? 'text-white' : 'icon-muted'} 
                />
                <span style={{ 
                  textShadow: 'none',
                  WebkitTextStroke: 'none',
                  textStroke: 'none'
                }}>{tab.label}</span>
              </motion.button>
            ))}
            
            {/* Mobile Profile Button */}
            <motion.button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="relative flex flex-col items-center space-y-1 px-3 py-2"
            >
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden"
                style={{
                  background: 'rgba(150, 255, 1, 0.15)',
                  border: '1px solid rgba(150, 255, 1, 0.3)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                }}
              >
                {profilePhoto ? (
                  <img 
                    src={profilePhoto} 
                    alt="Profile" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white text-xs font-semibold">
                    {getInitials()}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium text-white">Profile</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Notifications Modal */}
      <AnimatePresence>
        {showNotificationsModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setShowNotificationsModal(false)}
            />
            
            {/* Modal */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-96 bg-card border-l border-border z-50 shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border">
                <h2 className="text-xl font-semibold text-foreground">All Notifications</h2>
                <button
                  onClick={() => setShowNotificationsModal(false)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto min-h-0">
                {loadingNotifications ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-8 text-center">
                    <Bell className="w-12 h-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No notifications</h3>
                    <p className="text-sm text-muted-foreground">You're all caught up!</p>
                  </div>
                ) : (
                  <div className="p-4 space-y-4">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-lg border transition-all hover:bg-secondary ${
                          notification.urgent 
                            ? 'border-warning bg-warning/5' 
                            : 'border-border'
                        } ${!notification.read ? 'bg-primary/5' : ''}`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="text-2xl">{notification.icon}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className={`text-sm font-medium ${
                                notification.urgent ? 'text-warning' : 'text-foreground'
                              }`}>
                                {notification.title}
                              </h4>
                              <div className="flex items-center space-x-2">
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                                )}
                                <span className="text-xs text-muted-foreground">
                                  {getTimeAgo(notification.timestamp)}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {notification.message}
                            </p>
                            {notification.amount && (
                              <div className="mt-2 text-sm font-medium text-primary">
                                ${notification.amount.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-border">
                <button
                  onClick={() => {
                    // Mark all as read
                    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                  }}
                  className="w-full btn btn-outline btn-sm focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
                  style={{ outline: 'none', boxShadow: 'none' }}
                >
                  Mark All as Read
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingTabBar;
