import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Save, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  Search, 
  UserPlus,
  Send,
  ChevronDown,
  CheckCircle,
  User,
  FileText,
  ShoppingCart,
  Calendar
} from 'lucide-react';
import { useCustomers } from '../contexts/CustomerContext';
import { useCompany } from '../contexts/CompanyContext';
import { useCompanySettings } from '../hooks/useCompanySettings';
import { useCurrency } from '../contexts/CurrencyContext';
import Layout from '../components/NewLayout';
import { formatDate } from '../common/utils/dateUtils';

// Calendar Picker Component
const CalendarPicker = ({ selectedDate, onDateSelect }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };
  
  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };
  
  const isToday = (day) => {
    const today = new Date();
    const currentDate = new Date(currentYear, currentMonth, day);
    return today.toDateString() === currentDate.toDateString();
  };
  
  const isSelected = (day) => {
    if (!selectedDate) return false;
    const selected = new Date(selectedDate);
    const currentDate = new Date(currentYear, currentMonth, day);
    return selected.toDateString() === currentDate.toDateString();
  };
  
  const handleDateClick = (day) => {
    const date = new Date(currentYear, currentMonth, day);
    onDateSelect(date.toISOString().split('T')[0]);
  };
  
  const navigateMonth = (direction) => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };
  
  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-8"></div>);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isCurrentDay = isToday(day);
      const isSelectedDay = isSelected(day);
      
      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={`h-8 w-8 rounded text-sm transition-colors ${
            isSelectedDay
              ? 'bg-primary text-primary-foreground'
              : isCurrentDay
              ? 'bg-secondary text-primary font-semibold'
              : 'text-foreground hover:bg-secondary'
          }`}
        >
          {day}
        </button>
      );
    }
    
    return days;
  };
  
  return (
    <div className="calendar-picker">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigateMonth('prev')}
          className="p-1 hover:bg-secondary rounded transition-colors"
        >
          <ChevronDown className="w-4 h-4 rotate-90 text-muted-foreground" />
        </button>
        
        <h3 className="text-sm font-semibold text-foreground">
          {months[currentMonth]} {currentYear}
        </h3>
        
        <button
          onClick={() => navigateMonth('next')}
          className="p-1 hover:bg-secondary rounded transition-colors"
        >
          <ChevronDown className="w-4 h-4 -rotate-90 text-muted-foreground" />
        </button>
      </div>
      
      {/* Days of week */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {days.map(day => (
          <div key={day} className="h-6 text-xs font-medium text-muted-foreground text-center">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {renderCalendarDays()}
      </div>
      
      {/* Quick actions */}
      <div className="mt-4 pt-3 border-t border-border">
        <div className="flex gap-2">
          <button
            onClick={() => {
              const today = new Date();
              onDateSelect(today.toISOString().split('T')[0]);
            }}
            className="flex-1 px-2 py-1 text-xs bg-secondary hover:bg-secondary/80 text-foreground rounded transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => {
              const nextWeek = new Date();
              nextWeek.setDate(nextWeek.getDate() + 7);
              onDateSelect(nextWeek.toISOString().split('T')[0]);
            }}
            className="flex-1 px-2 py-1 text-xs bg-secondary hover:bg-secondary/80 text-foreground rounded transition-colors"
          >
            Next Week
          </button>
        </div>
      </div>
    </div>
  );
};

const InvoiceDesigner = () => {
  const navigate = useNavigate();
  const { customers, fetchCustomers } = useCustomers();
  const { companyProfile } = useCompany();
  const { settings: companySettings, loading: settingsLoading } = useCompanySettings();
  const { getSupportedCurrencies, getCurrencySymbol, changeCurrency, selectedCurrency } = useCurrency();
  
  // Form state
  const [formData, setFormData] = useState({
    customerId: '',
    dueDate: '',
    notes: '',
    currency: companySettings?.defaultCurrency || 'USD',
    lineItems: [
      { id: 1, description: 'Design Services', quantity: 1, rate: 0, tax: false, amount: 0, showHours: true, mode: 'hourly' }
    ]
  });

  // UI state
  const [showPreview, setShowPreview] = useState(true);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [nextItemMode, setNextItemMode] = useState('hourly'); // controls mode for the next item to be added
  const [activeItemId, setActiveItemId] = useState(null); // tracks which item is active
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  // Stable preview invoice tag (only for UI). Real number is assigned by backend on save
  const [previewInvoiceTag] = useState(() => `#${Math.random().toString(36).substr(2, 9).toUpperCase()}`);



  useEffect(() => {
    fetchCustomers();
    // Set default due date to 30 days from now
    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 30);
    
    // Use company settings currency as the primary currency
    const companyCurrency = companySettings?.defaultCurrency || 'USD';
    
    setFormData(prev => ({
      ...prev,
      dueDate: defaultDueDate.toISOString().split('T')[0],
      currency: companyCurrency
    }));
    
    // Sync the global currency context with company settings
    if (companyCurrency && companyCurrency !== selectedCurrency) {
      changeCurrency(companyCurrency);
    }
    
    // Set the first item as active by default
    setActiveItemId(1);
  }, [fetchCustomers, companySettings, changeCurrency, selectedCurrency]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.customer-dropdown')) {
        setShowCustomerDropdown(false);
      }
      if (!event.target.closest('[data-currency-dropdown]')) {
        setShowCurrencyDropdown(false);
      }
      if (!event.target.closest('[data-date-picker]')) {
        setShowDatePicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Calculate totals
  const calculateTotals = () => {
    const subtotal = formData.lineItems.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount = formData.lineItems
      .filter(item => item.tax)
      .reduce((sum, item) => sum + (item.amount * 0.1), 0); // 10% tax
    const total = subtotal + taxAmount;
    
    return { subtotal, taxAmount, total };
  };

  // Line item handlers
  const addLineItem = () => {
    const newId = Math.max(...formData.lineItems.map(item => item.id)) + 1;
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { 
        id: newId, 
        description: 'New Service', 
        quantity: 1, 
        rate: 0, 
        tax: false, 
        amount: 0,
        showHours: nextItemMode === 'hourly',
        mode: nextItemMode
      }]
    }));
    // Make the new item active
    setActiveItemId(newId);
    setHasUnsavedChanges(true);
  };

  const removeLineItem = (id) => {
    if (formData.lineItems.length > 1) {
      setFormData(prev => ({
        ...prev,
        lineItems: prev.lineItems.filter(item => item.id !== id)
      }));
      // If we're removing the active item, clear active state
      if (activeItemId === id) {
        setActiveItemId(null);
      }
      setHasUnsavedChanges(true);
    }
  };

  const updateLineItem = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          // Recalculate amount
          if (field === 'quantity' || field === 'rate' || field === 'mode') {
            updatedItem.amount = (updatedItem.mode === 'hourly')
              ? (updatedItem.quantity * updatedItem.rate)
              : updatedItem.rate;
          }
          return updatedItem;
        }
        return item;
      })
    }));
    setHasUnsavedChanges(true);
  };

  // Toggle individual item mode
  const toggleItemMode = (id) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item => {
        if (item.id === id) {
          const newMode = item.mode === 'hourly' ? 'fixed' : 'hourly';
          const updatedItem = { 
            ...item, 
            mode: newMode, 
            showHours: newMode === 'hourly' 
          };
          // Recalculate amount based on new mode
          updatedItem.amount = (newMode === 'hourly') 
            ? (updatedItem.quantity * updatedItem.rate) 
            : updatedItem.rate;
          return updatedItem;
        }
        return item;
      })
    }));
  };

  // Apply pricing mode (global switch)
  const applyPricingMode = (mode) => {
    setNextItemMode(mode);
    // Update all existing line items to match the new mode
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item => {
        const updatedItem = { ...item, mode, showHours: mode === 'hourly' };
        // Recalculate amount based on new mode
        updatedItem.amount = (mode === 'hourly') 
          ? (updatedItem.quantity * updatedItem.rate) 
          : updatedItem.rate;
        return updatedItem;
      })
    }));
  };

  // Customer handlers
  const selectCustomer = (customer) => {
    setFormData(prev => ({ ...prev, customerId: customer.id }));
    setCustomerSearch(customer.name);
    setShowCustomerDropdown(false);
  };

  const addNewCustomer = () => {
    // This would typically open a modal or navigate to customer creation
    alert('Customer creation feature would be implemented here');
  };

  // Save draft functionality
  const handleSaveDraft = async () => {
    if (!formData.customerId) {
      alert('Please select a customer');
      return;
    }

    setSaving(true);
    try {
      const totals = calculateTotals();
      
      // Validate line items before saving
      const validLineItems = formData.lineItems.filter(item => 
        item.description && item.description.trim() !== ''
      );
      
      if (validLineItems.length === 0) {
        alert('Please add at least one line item with a description');
        return;
      }

      // Prepare data in the format expected by the backend
      const invoiceData = {
        customerId: parseInt(formData.customerId),
        templateId: 'default', // Use default template
        dueDate: formData.dueDate,
        notes: formData.notes && formData.notes.trim() !== '' ? formData.notes.trim() : '',
        lineItems: validLineItems.map(item => ({
          description: item.description.trim(),
          quantity: item.quantity || 1,
          rate: item.rate || 0,
          amount: item.amount || 0,
          tax: item.tax || false
        })),
        subtotal: totals.subtotal,
        tax: totals.taxAmount,
        total: totals.total,
        status: 'draft' // Mark as draft
      };

      // Use the centralized API utility for better error handling
      const { api } = await import('../common/utils/api');
      const data = await api.post('/invoices', invoiceData);
      
      // API utility returns JSON directly on success
      if (data && data.success) {
        setHasUnsavedChanges(false);
        alert('Draft saved successfully!');
        navigate(`/invoices/${data.data.invoice.id}`);
      } else {
        throw new Error(data?.message || 'Failed to save draft');
      }
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Save and send functionality
  const handleSaveAndSend = async () => {
    if (!formData.customerId) {
      alert('Please select a customer');
      return;
    }

    setSaving(true);
    try {
      const totals = calculateTotals();
      
      // Validate line items before sending
      const validLineItems = formData.lineItems.filter(item => 
        item.description && item.description.trim() !== ''
      );
      
      if (validLineItems.length === 0) {
        alert('Please add at least one line item with a description');
        return;
      }

      // Prepare data in the format expected by the backend
      const invoiceData = {
        customerId: parseInt(formData.customerId),
        templateId: 'default', // Use default template
        dueDate: formData.dueDate,
        notes: formData.notes && formData.notes.trim() !== '' ? formData.notes.trim() : '',
        lineItems: validLineItems.map(item => ({
          description: item.description.trim(),
          quantity: item.quantity || 1,
          rate: item.rate || 0,
          amount: item.amount || 0,
          tax: item.tax || false
        })),
        subtotal: totals.subtotal,
        tax: totals.taxAmount,
        total: totals.total
      };

      // Use the centralized API utility for better error handling
      const { api } = await import('../common/utils/api');
      const data = await api.post('/invoices', invoiceData);
      
      // API utility returns JSON directly on success
      if (data && data.success) {
        // After creating the invoice, send it
        const invoiceId = data.data.invoice.id;
        
        // Send the invoice
        const sendData = await api.post(`/invoices/${invoiceId}/send`, {
          sendEmail: true,
          sendSms: false // You can make this configurable
        });
        
        if (sendData && sendData.success) {
          setHasUnsavedChanges(false);
          alert('Invoice created and sent successfully!');
          navigate(`/invoices/${invoiceId}`);
        } else {
          throw new Error(sendData?.message || 'Failed to send invoice');
        }
      } else {
        throw new Error(data?.message || 'Failed to create invoice');
      }
    } catch (error) {
      console.error('Error saving and sending invoice:', error);
      alert('Failed to save and send invoice: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Update currency
  const updateCurrency = (newCurrency) => {
    setFormData(prev => ({ ...prev, currency: newCurrency }));
    setHasUnsavedChanges(true);
  };

  const handleDateSelect = (date) => {
    setFormData(prev => ({ ...prev, dueDate: date }));
    setShowDatePicker(false);
    setHasUnsavedChanges(true);
  };

  // Calendar helper functions
  const formatDateForDisplay = (dateString) => {
    return formatDate(dateString, 'display');
  };

  // Common work item templates for quick addition
  const workItemTemplates = [
    { description: 'UX Research & Analysis', rate: 85, quantity: 1 },
    { description: 'Wireframing & Prototyping', rate: 75, quantity: 1 },
    { description: 'UI Design & Mockups', rate: 80, quantity: 1 },
    { description: 'User Testing & Feedback', rate: 90, quantity: 1 },
    { description: 'Design System Creation', rate: 95, quantity: 1 },
    { description: 'Responsive Design', rate: 85, quantity: 1 },
    { description: 'Design Review & Iteration', rate: 70, quantity: 1 },
    { description: 'Client Consultation', rate: 100, quantity: 1 }
  ];

  // Add template item
  const addTemplateItem = (template) => {
    const newId = Math.max(...formData.lineItems.map(item => item.id)) + 1;
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { 
        id: newId, 
        description: template.description, 
        quantity: template.quantity, 
        rate: template.rate, 
        tax: false, 
        amount: (nextItemMode === 'hourly') ? (template.quantity * template.rate) : template.rate,
        showHours: nextItemMode === 'hourly',
        mode: nextItemMode
      }]
    }));
  };




  const selectedCustomer = customers.find(c => c.id === formData.customerId);
  const totals = calculateTotals();

  if (settingsLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#0E141B] text-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#96ff01] mx-auto mb-4"></div>
            <p className="text-neutral-300">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8">
        {/* Header Controls */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="btn btn-outline btn-sm flex items-center space-x-2"
              >
                <span>←</span>
                <span>Back</span>
              </button>
              
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-white">Create New Invoice</h1>
                <div className="text-gray-400 text-sm">
                  {previewInvoiceTag}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Saved Status */}
              <div className="flex items-center space-x-2">
                {hasUnsavedChanges ? (
                  <div className="flex items-center space-x-2 text-orange-400">
                    <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                    <span className="text-sm">Unsaved changes</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-primary">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Saved</span>
                  </div>
                )}
              </div>
              
              {/* Currency Selector */}
              <div className="relative" data-currency-dropdown>
                <button
                  onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                  className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary flex items-center space-x-1"
                  style={{ outline: 'none', boxShadow: 'none' }}
                >
                  <span className="text-sm">{formData.currency} ({getCurrencySymbol(formData.currency)})</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                
                <AnimatePresence>
                  {showCurrencyDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-[120px]"
                    >
                      {getSupportedCurrencies().map((currency) => (
                        <button
                          key={currency.code}
                          onClick={() => {
                            updateCurrency(currency.code);
                            setShowCurrencyDropdown(false);
                          }}
                          className={`w-full px-3 py-2 text-sm text-left hover:bg-secondary transition-colors first:rounded-t-lg last:rounded-b-lg ${
                            formData.currency === currency.code ? 'bg-primary/10 text-primary' : 'text-foreground'
                          }`}
                        >
                          {currency.code} ({getCurrencySymbol(currency.code)})
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Hide Preview Button */}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary"
                style={{ outline: 'none', boxShadow: 'none' }}
                title={showPreview ? "Hide Preview" : "Show Preview"}
              >
                {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleSaveDraft}
                  disabled={saving}
                  className="btn btn-outline btn-sm p-2 hover:bg-secondary focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 active:bg-secondary"
                  style={{ outline: 'none', boxShadow: 'none' }}
                  title="Save Draft"
                >
                  <Save className="w-4 h-4" />
                </button>
                
                <button
                  onClick={handleSaveAndSend}
                  disabled={saving || !formData.customerId || formData.lineItems.length === 0}
                  className="btn btn-primary btn-sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Save & Send
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Two Pane Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Pane - Form */}
          <div className="space-y-6">
            
            {/* Customer Selection */}
            <motion.div 
              className="bg-card border border-border rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <div className="flex items-center space-x-3 p-4">
                <User className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Client Information</h3>
              </div>
              
              <div className="p-6 pt-0">
              
              <div className="relative customer-dropdown">
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder="Search customers..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      onFocus={() => setShowCustomerDropdown(true)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                      style={{ paddingLeft: '52px', backgroundColor: '#4A5568' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addNewCustomer}
                    className="btn btn-primary btn-sm flex items-center space-x-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>

                                 {/* Customer Dropdown */}
                <AnimatePresence initial={false}>
                {showCustomerDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-60 overflow-auto"
                  >
                     {customers.length === 0 ? (
                       <div className="px-4 py-2 text-muted-foreground text-sm bg-card">
                         Loading customers...
                       </div>
                     ) : (
                       <>
                         {customers
                           .filter(customer => 
                             customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                             customer.email.toLowerCase().includes(customerSearch.toLowerCase())
                           )
                           .map(customer => (
                             <div
                               key={customer.id}
                               onClick={() => selectCustomer(customer)}
                               className="px-4 py-2 hover:bg-bg-hover cursor-pointer border-b border-border last:border-b-0 transition-colors bg-card"
                             >
                               <div className="font-medium text-white">{customer.name}</div>
                               <div className="text-sm text-gray-400">{customer.email}</div>
                             </div>
                           ))}
                         {customers.filter(customer => 
                           customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                           customer.email.toLowerCase().includes(customerSearch.toLowerCase())
                         ).length === 0 && (
                           <div className="px-4 py-2 text-muted-foreground text-sm bg-card">
                             No customers found
                           </div>
                         )}
                       </>
                     )}
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {selectedCustomer && (
                <div className="mt-3 p-3 bg-primary/20 border border-primary/30 rounded-lg">
                  <div className="font-medium text-primary">{selectedCustomer.name}</div>
                  <div className="text-sm text-primary/80">{selectedCustomer.email}</div>
                </div>
              )}
              </div>
            </motion.div>

            

            {/* Invoice Details */}
            <motion.div 
              className="bg-card border border-border rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <div className="flex items-center space-x-3 p-4">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Invoice Details</h3>
              </div>
              
              <div className="p-6 pt-0">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Due Date</label>
                  <div className="relative" data-date-picker>
                    <button
                      type="button"
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full text-left flex items-center justify-between"
                    >
                      <span>{formatDateForDisplay(formData.dueDate) || 'Select date'}</span>
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                    </button>
                    
                    <AnimatePresence>
                      {showDatePicker && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                          className="absolute z-[9999] mt-1 bg-card border border-border rounded-lg shadow-lg p-4 min-w-[280px]"
                          style={{
                            top: '100%',
                            left: '0',
                            right: 'auto'
                          }}
                        >
                          <CalendarPicker 
                            selectedDate={formData.dueDate}
                            onDateSelect={handleDateSelect}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Notes</label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Optional notes..."
                    className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                  />
                </div>
              </div>
              </div>
            </motion.div>

                         {/* Line Items */}
             <motion.div 
               className="bg-card border border-border rounded-xl overflow-hidden"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.3, delay: 0.3 }}
             >
               <div className="flex items-center space-x-3 p-4">
                 <ShoppingCart className="w-5 h-5 text-primary" />
                 <h3 className="text-lg font-semibold text-foreground">Line Items</h3>
               </div>
               
               <div className="p-6 pt-0">

               {/* Quick Add Templates */}
               <div className="mb-4 p-3 bg-secondary rounded-lg border border-border">
                 <div className="text-sm font-medium text-foreground mb-2">Quick Add Common Items:</div>
                 <div className="flex flex-wrap gap-2">
                   {workItemTemplates.map((template, index) => (
                     <button
                       key={index}
                       type="button"
                       onClick={() => addTemplateItem(template)}
                       className="px-3 py-1 text-xs bg-muted hover:bg-bg-hover text-muted-foreground rounded-lg border border-border transition-colors"
                     >
                       {template.description}
                     </button>
                   ))}
                 </div>
               </div>
               
               {/* Line Items Table */}
               <div className="space-y-3">
                 {/* Table Header */}
                 <div className="grid grid-cols-12 gap-2 px-3 py-2 text-xs font-medium text-muted-foreground border-b border-border">
                   <div className="col-span-5">Description</div>
                   <div className="col-span-2">Hours</div>
                   <div className="col-span-2">Rate/Price</div>
                   <div className="col-span-2">Amount</div>
                   <div className="col-span-1">Tax</div>
                 </div>

                 {/* Line Items */}
                 <AnimatePresence mode="popLayout">
                   {formData.lineItems.map((item, index) => (
                     <motion.div 
                       key={item.id}
                       layout
                       initial={{ opacity: 0, y: -10, scale: 0.95 }}
                       animate={{ opacity: 1, y: 0, scale: 1 }}
                       exit={{ 
                         opacity: 0, 
                         x: -100, 
                         scale: 0.95,
                         transition: { duration: 0.2 }
                       }}
                       transition={{ duration: 0.2 }}
                       className={`grid grid-cols-12 gap-2 items-center rounded-lg transition-all duration-300 ease-in-out cursor-pointer ${
                         activeItemId === item.id ? 'bg-secondary border border-primary pt-4 pb-4 px-4' : 'bg-secondary hover:bg-bg-hover pt-4 pb-1 px-4'
                       }`}
                       onClick={() => setActiveItemId(item.id)}
                     >
                     {/* Description */}
                     <div className="col-span-5">
                       <input
                         type="text"
                         placeholder="What work was completed?"
                         value={item.description}
                         onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                         className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                       />
                       

                     </div>

                     {/* Hours */}
                     <div className="col-span-2">
                       <input
                         type="number"
                         step="0.25"
                         min="0"
                         placeholder="Hours"
                         value={item.quantity}
                         onChange={(e) => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                         disabled={item.mode !== 'hourly'}
                         className={`bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full ${item.mode !== 'hourly' ? 'opacity-40 cursor-not-allowed' : ''}`}
                       />
                     </div>

                     {/* Rate */}
                     <div className="relative col-span-2">
                       <input
                         type="number"
                         step="0.01"
                         min="0"
                         placeholder={item.mode === 'hourly' ? 'Rate' : 'Price'}
                         value={item.rate}
                         onChange={(e) => updateLineItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                         className="bg-secondary border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                       />
                     </div>

                     {/* Amount */}
                     <div className="col-span-2">
                       <div className="px-3 py-2 text-sm text-primary font-medium bg-secondary rounded-lg">
                         {getCurrencySymbol(formData.currency)}{item.amount.toFixed(2)}
                       </div>
                     </div>

                     {/* Tax & Actions */}
                     <div className="col-span-1 flex flex-col items-center space-y-2">
                       <input
                         type="checkbox"
                         checked={item.tax}
                         onChange={(e) => updateLineItem(item.id, 'tax', e.target.checked)}
                         className="rounded border-border bg-secondary text-primary focus:ring-primary focus:ring-offset-0"
                         title="Apply tax to this item"
                       />

                       {formData.lineItems.length > 1 && (
                         <button
                           type="button"
                           onClick={() => removeLineItem(item.id)}
                           className="text-red-400 hover:text-red-300 p-1 rounded transition-colors"
                           title="Remove this item"
                         >
                           <Trash2 className="h-4 w-4" />
                         </button>
                       )}
                     </div>

                     {/* Inline controls (only under active item) */}
                     <AnimatePresence initial={false}>
                     {activeItemId === item.id && (
                       <motion.div
                         className="col-span-12 mt-3"
                         initial={{ height: 0, opacity: 0, y: -8 }}
                         animate={{ height: 'auto', opacity: 1, y: 0 }}
                         exit={{ height: 0, opacity: 0, y: -8 }}
                         transition={{ duration: 0.25, ease: 'easeInOut' }}
                       >
                         <div className="flex items-center justify-between p-1">
                           <div className="flex items-center bg-card rounded-full border border-border p-1">
                             <button
                               type="button"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 if (item.mode !== 'hourly') toggleItemMode(item.id);
                               }}
                               className={`px-3 py-1 text-xs rounded-full transition-colors ${
                                 item.mode === 'hourly' ? 'bg-primary/20 text-primary border border-primary/30' : 'text-muted-foreground hover:text-foreground'
                               }`}
                             >
                               Hourly
                             </button>
                             <button
                               type="button"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 if (item.mode !== 'fixed') toggleItemMode(item.id);
                               }}
                               className={`ml-1 px-3 py-1 text-xs rounded-full transition-colors ${
                                 item.mode === 'fixed' ? 'bg-primary/20 text-primary border border-primary/30' : 'text-muted-foreground hover:text-foreground'
                               }`}
                             >
                               Fixed price
                             </button>
                           </div>
                           <button
                             type="button"
                             onClick={(e) => {
                               e.stopPropagation();
                               addLineItem();
                             }}
                             className="btn btn-primary btn-sm flex items-center space-x-2"
                           >
                             <Plus className="h-4 w-4" />
                             <span>Add Item</span>
                           </button>
                         </div>
                       </motion.div>
                     )}
                     </AnimatePresence>
                     </motion.div>
                   ))}
                 </AnimatePresence>
               </div>

               {/* Summary */}
               <div className="mt-4 p-3 bg-secondary rounded-lg border border-border">
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-muted-foreground">Total Items: {formData.lineItems.length}</span>
                   <span className="text-muted-foreground">Subtotal: {getCurrencySymbol(formData.currency)}{totals.subtotal.toFixed(2)}</span>
                   {totals.taxAmount > 0 && (
                     <span className="text-muted-foreground">Tax: {getCurrencySymbol(formData.currency)}{totals.taxAmount.toFixed(2)}</span>
                   )}
                   <span className="text-primary font-semibold">Total: {getCurrencySymbol(formData.currency)}{totals.total.toFixed(2)}</span>
                 </div>
               </div>
               </div>
             </motion.div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={saving || !formData.customerId || formData.lineItems.length === 0}
                className="btn btn-outline btn-sm flex-1 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
                style={{ outline: 'none', boxShadow: 'none' }}
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{saving ? 'Saving...' : 'Save Draft'}</span>
              </button>
              
              <button
                type="button"
                onClick={handleSaveAndSend}
                disabled={saving || !formData.customerId || formData.lineItems.length === 0}
                className="btn btn-primary btn-sm flex-1 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{saving ? 'Sending...' : 'Save & Send'}</span>
              </button>
            </div>
          </div>

          {/* Right Pane - Preview */}
          {showPreview && (
            <motion.div 
              className="bg-card border border-border rounded-xl p-8 max-h-screen overflow-y-auto"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              {/* Modern Header Section - EXACT PDF Template Match */}
              <div 
                className="text-white rounded-xl mb-8"
                style={{ 
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  padding: '2rem',
                  borderRadius: '12px',
                  marginBottom: '2rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {/* Modern Logo Circle - Exact PDF Match */}
                    <div 
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'rgba(255, 255, 255, 0.2)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        color: 'white'
                      }}
                    >
                      {companyProfile?.name ? companyProfile.name.substring(0, 2).toUpperCase() : 'YC'}
                    </div>
                    <div>
                      <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: 300 }}>{companyProfile?.name || 'Your Company'}</h1>
                      <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
                        {companyProfile?.addressLine1 || '123 Business St'}<br />
                        {companyProfile ? `${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}` : 'City, State 12345'}<br />
                        {companyProfile?.phone || '+1-555-0123'} • {companyProfile?.email || 'contact@company.com'}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <h1 style={{ fontSize: '3rem', fontWeight: 300, margin: 0, textAlign: 'right' }}>INVOICE</h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9, textAlign: 'right', marginTop: '0.5rem' }}>{previewInvoiceTag}</p>
                  </div>
                </div>
              </div>

              {/* Invoice Details Section - EXACT PDF Template Match */}
              <div 
                style={{
                  background: '#f8fafc',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}
              >
                <h2 
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: '#10b981',
                    marginBottom: '1rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  Invoice Details
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div>
                    <h3 style={{ color: '#10b981', marginBottom: '1rem' }}>Bill To:</h3>
                    {selectedCustomer ? (
                      <p style={{ margin: '0.5rem 0' }}>
                        <strong>{selectedCustomer.name}</strong><br />
                        {selectedCustomer.email}<br />
                        {selectedCustomer.address && <>{selectedCustomer.address}<br /></>}
                      </p>
                    ) : (
                      <p style={{ margin: '0.5rem 0', color: '#64748b' }}>
                        <strong>No customer selected</strong><br />
                        Please select a customer
                      </p>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Issue Date:</strong> {formatDate(new Date(), 'display')}
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Due Date:</strong> {formData.dueDate ? formatDate(formData.dueDate, 'display') : 'N/A'}
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Payment Terms:</strong> Net 30
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Status:</strong> 
                      <span 
                        style={{
                          background: '#f59e0b',
                          color: 'white',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.875rem',
                          textTransform: 'uppercase',
                          marginLeft: '0.5rem'
                        }}
                      >
                        draft
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Line Items Section - EXACT PDF Template Match */}
              <div 
                style={{
                  background: '#f8fafc',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}
              >
                <h2 
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: '#10b981',
                    marginBottom: '1rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  Items & Services
                </h2>
                <table 
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    margin: '1rem 0'
                  }}
                >
                  <thead>
                    <tr>
                      <th 
                        style={{
                          background: '#10b981',
                          color: 'white',
                          padding: '1rem',
                          textAlign: 'left',
                          fontWeight: 500
                        }}
                      >
                        #
                      </th>
                      <th 
                        style={{
                          background: '#10b981',
                          color: 'white',
                          padding: '1rem',
                          textAlign: 'left',
                          fontWeight: 500
                        }}
                      >
                        Description
                      </th>
                      <th 
                        style={{
                          background: '#10b981',
                          color: 'white',
                          padding: '1rem',
                          textAlign: 'left',
                          fontWeight: 500
                        }}
                      >
                        Quantity
                      </th>
                      <th 
                        style={{
                          background: '#10b981',
                          color: 'white',
                          padding: '1rem',
                          textAlign: 'left',
                          fontWeight: 500
                        }}
                      >
                        Unit Price
                      </th>
                      <th 
                        style={{
                          background: '#10b981',
                          color: 'white',
                          padding: '1rem',
                          textAlign: 'left',
                          fontWeight: 500
                        }}
                      >
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence mode="popLayout">
                      {formData.lineItems.map((item, index) => (
                        <motion.tr 
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ 
                            opacity: 0, 
                            x: -50, 
                            transition: { duration: 0.15 }
                          }}
                          transition={{ duration: 0.15 }}
                          style={{ background: '#f1f5f9' }}
                        >
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {index + 1}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {item.description || `Item ${index + 1}`}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {item.quantity}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {getCurrencySymbol(formData.currency)}{item.rate.toFixed(2)}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {getCurrencySymbol(formData.currency)}{item.amount.toFixed(2)}
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>

              {/* Totals Section - EXACT PDF Template Match */}
              <div 
                style={{
                  background: '#10b981',
                  color: 'white',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  marginTop: '2rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Subtotal:</span>
                  <span>{getCurrencySymbol(formData.currency)}{totals.subtotal.toFixed(2)}</span>
                </div>
                
                {totals.taxAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Tax:</span>
                    <span>{getCurrencySymbol(formData.currency)}{totals.taxAmount.toFixed(2)}</span>
                  </div>
                )}
                
                <div 
                  style={{ 
                    borderTop: '2px solid rgba(255,255,255,0.3)', 
                    paddingTop: '1rem', 
                    marginTop: '1rem' 
                  }}
                >
                  <div 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      fontSize: '1.5rem',
                      fontWeight: 600
                    }}
                  >
                    <span>Total:</span>
                    <span>{getCurrencySymbol(formData.currency)}{totals.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Notes Section - EXACT PDF Template Match */}
              {formData.notes && (
                <div 
                  style={{
                    background: '#f8fafc',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem'
                  }}
                >
                  <h2 
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      color: '#10b981',
                      marginBottom: '1rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    Notes
                  </h2>
                  <p>{formData.notes}</p>
                </div>
              )}

              {/* Footer - EXACT PDF Template Match */}
              <div 
                style={{
                  textAlign: 'center',
                  marginTop: '3rem',
                  padding: '2rem',
                  borderTop: '2px solid #e2e8f0',
                  color: '#64748b'
                }}
              >
                <p>Thank you for your business!</p>
                <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                  This invoice was generated electronically on {formatDate(new Date(), 'display')}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default InvoiceDesigner;
