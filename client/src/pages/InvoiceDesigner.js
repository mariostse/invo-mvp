import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft,
  Save, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  Send,
  ChevronDown,
  CheckCircle,
  User,
  FileText,
  ShoppingCart,
  Calendar,
  Smartphone,
  Monitor,
  Settings,
  AlertCircle
} from 'lucide-react';
import { useCompany } from '../contexts/CompanyContext';
import { useInvoice } from '../contexts/InvoiceContext';
import { useCompanySettings } from '../hooks/useCompanySettings';
import { useCurrency } from '../contexts/CurrencyContext';
import Layout from '../components/NewLayout';
import { formatDate } from '../common/utils/dateUtils';
import { InvoiceLivePreview } from '../components/invoice-creator-v2/InvoiceLivePreview';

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
              ? 'text-primary font-semibold'
              : 'text-foreground hover:bg-muted'
          }`}
          style={{ backgroundColor: isSelectedDay ? undefined : (isCurrentDay ? '#4A5568' : '#4A5568') }}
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
          className="p-1 hover:bg-muted rounded transition-colors"
          style={{ backgroundColor: '#4A5568' }}
        >
          <ChevronDown className="w-4 h-4 rotate-90 text-muted-foreground" />
        </button>
        
        <h3 className="text-sm font-semibold text-foreground">
          {months[currentMonth]} {currentYear}
        </h3>
        
        <button
          onClick={() => navigateMonth('next')}
          className="p-1 hover:bg-muted rounded transition-colors"
          style={{ backgroundColor: '#4A5568' }}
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
            className="flex-1 px-2 py-1 text-xs text-foreground rounded transition-colors hover:bg-muted"
            style={{ backgroundColor: '#4A5568' }}
          >
            Today
          </button>
          <button
            onClick={() => {
              const nextWeek = new Date();
              nextWeek.setDate(nextWeek.getDate() + 7);
              onDateSelect(nextWeek.toISOString().split('T')[0]);
            }}
            className="flex-1 px-2 py-1 text-xs text-foreground rounded transition-colors hover:bg-muted"
            style={{ backgroundColor: '#4A5568' }}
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
  const { companyProfile } = useCompany();
  const { updateCurrentInvoice, updateCompanySettings, updateFormattedAddress } = useInvoice();
  const { settings: companySettings, loading: settingsLoading, isComplete: settingsComplete } = useCompanySettings();
  const { getSupportedCurrencies, getCurrencySymbol, changeCurrency, selectedCurrency } = useCurrency();
  
  // Form state
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    customerCity: '',
    customerState: '',
    customerZipCode: '',
    customerCountry: '',
    dueDate: '',
    notes: '',
    currency: companySettings?.defaultCurrency || 'USD',
    lineItems: [
      { id: 1, description: 'Design Services', quantity: 1, rate: 0, tax: false, amount: 0, showHours: true, mode: 'hourly' }
    ]
  });

  // UI state
  const [showPreview, setShowPreview] = useState(true);
  const [viewMode, setViewMode] = useState('desktop'); // desktop or mobile
  const [mobileTab, setMobileTab] = useState('edit'); // edit or preview for mobile
  const [nextItemMode, setNextItemMode] = useState('hourly'); // controls mode for the next item to be added
  const [activeItemId, setActiveItemId] = useState(null); // tracks which item is active
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  // Stable preview invoice tag (only for UI). Real number is assigned by backend on save
  const [previewInvoiceTag] = useState(() => `#${Math.random().toString(36).substr(2, 9).toUpperCase()}`);



  useEffect(() => {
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
  }, [companySettings, changeCurrency, selectedCurrency]);

  // Update invoice context whenever invoice data changes
  useEffect(() => {
    if (companySettings && companyProfile) {
      const invoiceData = convertToInvoiceFormat();
      updateCurrentInvoice(invoiceData);
      updateCompanySettings(companySettings);
      updateFormattedAddress(`${companyProfile.addressLine1}, ${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}`);
    }
  }, [formData, companySettings, companyProfile, updateCurrentInvoice, updateCompanySettings, updateFormattedAddress]);

  // Responsive layout logic
  const isMobile = window.innerWidth < 1024;
  
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      if (mobile && viewMode === 'desktop') {
        setViewMode('mobile');
      } else if (!mobile && viewMode === 'mobile') {
        setViewMode('desktop');
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
    
    return () => window.removeEventListener('resize', handleResize);
  }, [viewMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey)) {
        if (e.key === 's') {
          e.preventDefault();
          handleSaveDraft();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleSaveAndSend();
        } else if (e.key === 'p') {
          e.preventDefault();
          setShowPreview(!showPreview);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPreview]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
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


  // Customer handlers
  const updateCustomerField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };


  // Save draft functionality
  const handleSaveDraft = async () => {
    if (!formData.customerName || !formData.customerEmail) {
      alert('Please enter customer name and email');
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
        customerName: formData.customerName.trim(),
        customerEmail: formData.customerEmail.trim(),
        customerPhone: formData.customerPhone?.trim() || '',
        customerAddress: formData.customerAddress?.trim() || '',
        customerCity: formData.customerCity?.trim() || '',
        customerState: formData.customerState?.trim() || '',
        customerZipCode: formData.customerZipCode?.trim() || '',
        customerCountry: formData.customerCountry?.trim() || '',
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
    if (!formData.customerName || !formData.customerEmail) {
      alert('Please enter customer name and email');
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
        customerName: formData.customerName.trim(),
        customerEmail: formData.customerEmail.trim(),
        customerPhone: formData.customerPhone?.trim() || '',
        customerAddress: formData.customerAddress?.trim() || '',
        customerCity: formData.customerCity?.trim() || '',
        customerState: formData.customerState?.trim() || '',
        customerZipCode: formData.customerZipCode?.trim() || '',
        customerCountry: formData.customerCountry?.trim() || '',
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

  const handleGoBack = () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm('You have unsaved changes. Are you sure you want to leave?');
      if (!confirmed) return;
    }
    navigate('/invoices');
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

  // Convert form data to Invoice format for live preview
  const convertToInvoiceFormat = () => {
    const totals = calculateTotals();
    
    return {
      invoiceNumber: previewInvoiceTag,
      issueDate: new Date(),
      dueDate: new Date(formData.dueDate),
      status: 'draft',
      client: {
        name: formData.customerName || '',
        email: formData.customerEmail || '',
        phone: formData.customerPhone || '',
        address: formData.customerAddress || '',
        city: formData.customerCity || '',
        state: formData.customerState || '',
        zipCode: formData.customerZipCode || '',
        country: formData.customerCountry || ''
      },
      items: formData.lineItems.map(item => ({
        id: item.id.toString(),
        description: item.description,
        quantity: item.quantity,
        rate: item.rate,
        amount: item.amount
      })),
      totals: {
        subtotal: totals.subtotal,
        taxRate: 10, // Default 10% tax rate
        taxAmount: totals.taxAmount,
        discountRate: 0,
        discountAmount: 0,
        total: totals.total
      },
      paymentTerms: 30,
      currency: formData.currency,
      paymentInstructions: '',
      notes: formData.notes || ''
    };
  };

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
      <div className="min-h-screen flex flex-col">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleGoBack}
                className="btn btn-ghost btn-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </button>
              
              <div>
                <h1 className="text-2xl font-bold text-foreground">Create Invoice</h1>
                <p className="text-sm text-muted-foreground">{previewInvoiceTag}</p>
              </div>
            </div>
            
            {/* Right Side Controls */}
            <div className="flex items-center space-x-4">
              {/* Company Setup Warning */}
              {!settingsLoading && !settingsComplete && (
                <div className="flex items-center space-x-2 text-warning">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">Complete company setup</span>
                  <button
                    onClick={() => navigate('/account')}
                    className="btn btn-outline btn-sm text-warning border-warning hover:bg-warning hover:text-black focus:outline-none focus:ring-0 focus:ring-offset-0 active:outline-none active:ring-0 active:ring-offset-0 focus-visible:outline-none focus-visible:ring-0"
                    style={{ outline: 'none', boxShadow: 'none' }}
                  >
                    <Settings className="w-4 h-4 mr-1" />
                    Settings
                  </button>
                </div>
              )}

              {/* Save Status */}
              {hasUnsavedChanges && (
                <div className="flex items-center space-x-2 text-warning">
                  <div className="w-2 h-2 bg-warning rounded-full"></div>
                    <span className="text-sm">Unsaved changes</span>
                  </div>
              )}
              
              {!hasUnsavedChanges && !saving && (
                  <div className="flex items-center space-x-2 text-primary">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Saved</span>
                  </div>
                )}
              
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
                          className={`w-full px-3 py-2 text-sm text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                            formData.currency === currency.code ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                          }`}
                          style={{ backgroundColor: formData.currency === currency.code ? undefined : '#4A5568' }}
                        >
                          {currency.code} ({getCurrencySymbol(currency.code)})
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* View Mode Toggle */}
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
                  disabled={saving || !formData.customerName || !formData.customerEmail || formData.lineItems.length === 0}
                  className="btn btn-primary btn-sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Save & Send
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        {viewMode === 'mobile' && (
          <div className="bg-card border border-border rounded-lg mb-6 flex">
            <button
              onClick={() => setMobileTab('edit')}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 ${
                mobileTab === 'edit'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Edit Invoice
            </button>
            <button
              onClick={() => setMobileTab('preview')}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 ${
                mobileTab === 'preview'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Preview
            </button>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {viewMode === 'desktop' ? (
            /* Desktop Split Screen Layout */
            <>
              {/* Left Panel - Form Editor */}
              <div className={`${showPreview ? 'w-1/2' : 'w-full'} border-r border-border overflow-y-auto transition-all duration-300`}>
                <div className="p-8">
                  {/* Form Content */}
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Client Name *</label>
                    <input
                      type="text"
                      placeholder="Enter client name"
                      value={formData.customerName}
                      onChange={(e) => updateCustomerField('customerName', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Email *</label>
                    <input
                      type="email"
                      placeholder="client@example.com"
                      value={formData.customerEmail}
                      onChange={(e) => updateCustomerField('customerEmail', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Phone</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.customerPhone}
                      onChange={(e) => updateCustomerField('customerPhone', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                       </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Address</label>
                    <input
                      type="text"
                      placeholder="123 Main Street"
                      value={formData.customerAddress}
                      onChange={(e) => updateCustomerField('customerAddress', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                             </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">City</label>
                    <input
                      type="text"
                      placeholder="City"
                      value={formData.customerCity}
                      onChange={(e) => updateCustomerField('customerCity', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                           </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">State</label>
                    <input
                      type="text"
                      placeholder="State"
                      value={formData.customerState}
                      onChange={(e) => updateCustomerField('customerState', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
              </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">ZIP Code</label>
                    <input
                      type="text"
                      placeholder="12345"
                      value={formData.customerZipCode}
                      onChange={(e) => updateCustomerField('customerZipCode', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Country</label>
                    <input
                      type="text"
                      placeholder="Country"
                      value={formData.customerCountry}
                      onChange={(e) => updateCustomerField('customerCountry', e.target.value)}
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                      style={{ backgroundColor: '#4A5568' }}
                    />
                  </div>
                </div>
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
                      className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full text-left flex items-center justify-between"
                      style={{ backgroundColor: '#4A5568' }}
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
                    className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                    style={{ backgroundColor: '#4A5568' }}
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
                       className="px-3 py-1.5 text-xs bg-card hover:bg-primary/10 text-foreground rounded-lg border border-border hover:border-primary transition-all duration-200 hover:shadow-sm"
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
                         className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                         style={{ backgroundColor: '#4A5568' }}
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
                         className={`border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full ${item.mode !== 'hourly' ? 'opacity-40 cursor-not-allowed' : ''}`}
                         style={{ backgroundColor: '#4A5568' }}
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
                         className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                         style={{ backgroundColor: '#4A5568' }}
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
                                 item.mode === 'hourly' ? 'bg-primary text-primary-foreground border border-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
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
                                 item.mode === 'fixed' ? 'bg-primary text-primary-foreground border border-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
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

                  </div>
            </div>
          </div>

              {/* Right Panel - Live Preview */}
              <AnimatePresence>
          {showPreview && (
            <motion.div 
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: '50%', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-y-auto bg-card"
                  >
                    <InvoiceLivePreview
                      invoice={convertToInvoiceFormat()}
                      companySettings={companySettings}
                      formattedAddress={companyProfile ? `${companyProfile.addressLine1}, ${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}` : ''}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            /* Mobile Tab Layout */
            <div className="w-full overflow-y-auto">
              {mobileTab === 'edit' ? (
                <div className="p-8">
                  {/* Form Content */}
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">Client Name *</label>
                            <input
                              type="text"
                              placeholder="Enter client name"
                              value={formData.customerName}
                              onChange={(e) => updateCustomerField('customerName', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                    </div>
                          
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">Email *</label>
                            <input
                              type="email"
                              placeholder="client@example.com"
                              value={formData.customerEmail}
                              onChange={(e) => updateCustomerField('customerEmail', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                  </div>
                          
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">Phone</label>
                            <input
                              type="tel"
                              placeholder="+1 (555) 123-4567"
                              value={formData.customerPhone}
                              onChange={(e) => updateCustomerField('customerPhone', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                  </div>
                          
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">Address</label>
                            <input
                              type="text"
                              placeholder="123 Main Street"
                              value={formData.customerAddress}
                              onChange={(e) => updateCustomerField('customerAddress', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                </div>
                          
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">City</label>
                            <input
                              type="text"
                              placeholder="City"
                              value={formData.customerCity}
                              onChange={(e) => updateCustomerField('customerCity', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
              </div>

                  <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">State</label>
                            <input
                              type="text"
                              placeholder="State"
                              value={formData.customerState}
                              onChange={(e) => updateCustomerField('customerState', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                  </div>
                          
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">ZIP Code</label>
                            <input
                              type="text"
                              placeholder="12345"
                              value={formData.customerZipCode}
                              onChange={(e) => updateCustomerField('customerZipCode', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                    </div>
                          
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">Country</label>
                            <input
                              type="text"
                              placeholder="Country"
                              value={formData.customerCountry}
                              onChange={(e) => updateCustomerField('customerCountry', e.target.value)}
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
                            />
                    </div>
                    </div>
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
                                className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full text-left flex items-center justify-between"
                                style={{ backgroundColor: '#4A5568' }}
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
                              className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                              style={{ backgroundColor: '#4A5568' }}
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
                                className="px-3 py-1.5 text-xs bg-card hover:bg-primary/10 text-foreground rounded-lg border border-border hover:border-primary transition-all duration-200 hover:shadow-sm"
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
                                    className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                                    style={{ backgroundColor: '#4A5568' }}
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
                                    className={`border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full ${item.mode !== 'hourly' ? 'opacity-40 cursor-not-allowed' : ''}`}
                                    style={{ backgroundColor: '#4A5568' }}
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
                                    className="border border-border rounded-full px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
                                    style={{ backgroundColor: '#4A5568' }}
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
                                              item.mode === 'hourly' ? 'bg-primary text-primary-foreground border border-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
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
                                              item.mode === 'fixed' ? 'bg-primary text-primary-foreground border border-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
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
                        disabled={saving || !formData.customerName || !formData.customerEmail || formData.lineItems.length === 0}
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
                        disabled={saving || !formData.customerName || !formData.customerEmail || formData.lineItems.length === 0}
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
                </div>
              ) : (
                <InvoiceLivePreview
                  invoice={convertToInvoiceFormat()}
                  companySettings={companySettings}
                  formattedAddress={companyProfile ? `${companyProfile.addressLine1}, ${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}` : ''}
                />
              )}
            </div>
          )}
        </div>

        {/* Keyboard Shortcuts Help */}
        <div className="fixed bottom-6 left-6 card-modern px-4 py-2 text-sm opacity-0 hover:opacity-100 transition-opacity duration-300">
          <div className="font-medium mb-1 text-foreground">Keyboard Shortcuts</div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div>Ctrl+S: Save Draft</div>
            <div>Ctrl+Enter: Save & Send</div>
            <div>Ctrl+P: Toggle Preview</div>
          </div>
        </div>

        {/* Validation Errors Toast */}
        <AnimatePresence>
          {Object.keys(validationErrors).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-6 right-6 bg-destructive border border-destructive text-destructive-foreground px-4 py-3 rounded-lg max-w-sm"
            >
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium">Please fix the following errors:</h4>
                  <ul className="mt-1 text-sm space-y-1">
                    {Object.entries(validationErrors).map(([field, error]) => (
                      <li key={field}>• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default InvoiceDesigner;
