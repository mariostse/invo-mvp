import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Save,
  Download,
  Eye,
  EyeOff,
  Settings,
  AlertCircle,
  CheckCircle,
  Building2,
  Smartphone,
  Monitor,
  ChevronDown
} from 'lucide-react';
import { Button, Layout } from '../components';
import { useCompanySettings } from '../hooks/useCompanySettings';
import { useAutoSave } from '../hooks/useAutoSave';
import { useCurrency } from '../contexts/CurrencyContext';
import { Invoice, InvoiceItem, Client, InvoiceTotals, PAYMENT_TERMS } from '../types/invoice';
import { InvoiceFormEditor } from '../components/invoice-creator-v2/InvoiceFormEditor';
import { InvoiceLivePreview } from '../components/invoice-creator-v2/InvoiceLivePreview';
import { useDebounce } from '../hooks/useDebounce';

// Generate invoice number
const generateInvoiceNumber = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${year}${month}-${random}`;
};

// Create default invoice
const createDefaultInvoice = (companySettings: any): Invoice => {
  const now = new Date();
  const dueDate = new Date();
  dueDate.setDate(now.getDate() + (companySettings.defaultPaymentTerms || 30));

  return {
    invoiceNumber: generateInvoiceNumber(),
    issueDate: now,
    dueDate,
    status: 'draft',
    items: [{
      id: '1',
      description: '',
      quantity: 1,
      rate: 0,
      amount: 0
    }],
    totals: {
      subtotal: 0,
      taxRate: companySettings.defaultTaxRate || 0,
      taxAmount: 0,
      discountRate: 0,
      discountAmount: 0,
      total: 0
    },
    paymentTerms: companySettings.defaultPaymentTerms || 30,
    currency: companySettings.defaultCurrency || 'USD',
    paymentInstructions: companySettings.paymentInstructions || ''
  };
};

export const InvoiceCreatorSplitScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get('customerId');
  
  const { settings: companySettings, loading: settingsLoading, isComplete: settingsComplete, formattedAddress } = useCompanySettings();
  const { getSupportedCurrencies, getCurrencySymbol, changeCurrency, selectedCurrency } = useCurrency();
  
  const [invoice, setInvoice] = useState<Invoice>(() => createDefaultInvoice(companySettings));
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  // Debounce invoice updates for performance
  const debouncedInvoice = useDebounce(invoice, 300);

  // Initialize invoice with company settings once loaded
  useEffect(() => {
    if (!settingsLoading && companySettings) {
      const companyCurrency = companySettings.defaultCurrency || 'USD';
      
      setInvoice(prev => ({
        ...prev,
        totals: {
          ...prev.totals,
          taxRate: companySettings.defaultTaxRate || 0
        },
        paymentTerms: companySettings.defaultPaymentTerms || 30,
        currency: companyCurrency,
        paymentInstructions: companySettings.paymentInstructions || ''
      }));
      
      // Sync the global currency context with company settings
      if (companyCurrency && companyCurrency !== selectedCurrency) {
        changeCurrency(companyCurrency);
      }
    }
  }, [settingsLoading, companySettings, changeCurrency, selectedCurrency]);

  // Auto-save functionality
  const handleAutoSave = useCallback(async () => {
    if (!hasUnsavedChanges) return;
    
    setSaving(true);
    try {
      // TODO: Implement actual save to API
      console.log('Auto-saving invoice:', debouncedInvoice);
      await new Promise(resolve => setTimeout(resolve, 500)); // Mock API call
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setSaving(false);
    }
  }, [debouncedInvoice, hasUnsavedChanges]);

  const { triggerAutoSave, forceSave } = useAutoSave({
    onSave: handleAutoSave,
    enabled: hasUnsavedChanges,
    delay: 500
  });

  // Trigger auto-save when debounced invoice changes
  useEffect(() => {
    if (hasUnsavedChanges) {
      triggerAutoSave();
    }
  }, [debouncedInvoice, hasUnsavedChanges, triggerAutoSave]);

  // Mark as changed when invoice updates
  const updateInvoice = useCallback((updates: Partial<Invoice>) => {
    setInvoice(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
    
    // Clear validation errors for updated fields
    const updatedFields = Object.keys(updates);
    setValidationErrors(prev => {
      const newErrors = { ...prev };
      updatedFields.forEach(field => delete newErrors[field]);
      return newErrors;
    });
  }, []);

  // Calculate totals whenever items or rates change
  const calculateTotals = useCallback((items: InvoiceItem[], taxRate: number, discountRate: number): InvoiceTotals => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const discountAmount = (subtotal * discountRate) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * taxRate) / 100;
    const total = taxableAmount + taxAmount;

    return {
      subtotal,
      taxRate,
      taxAmount,
      discountRate,
      discountAmount,
      total
    };
  }, []);

  // Update totals when items change
  useEffect(() => {
    const newTotals = calculateTotals(invoice.items, invoice.totals.taxRate, invoice.totals.discountRate);
    if (JSON.stringify(newTotals) !== JSON.stringify(invoice.totals)) {
      setInvoice(prev => ({ ...prev, totals: newTotals }));
      setHasUnsavedChanges(true);
    }
  }, [invoice.items, invoice.totals.taxRate, invoice.totals.discountRate, calculateTotals]);

  // Validation logic
  const validateInvoice = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    if (!invoice.client) {
      errors.client = 'Please select a client';
    }

    if (invoice.items.length === 0) {
      errors.items = 'Please add at least one item';
    } else if (invoice.items.every(item => !item.description.trim())) {
      errors.items = 'Please add item descriptions';
    }

    if (invoice.totals.total <= 0) {
      errors.total = 'Invoice total must be greater than zero';
    }

    // Check for empty item descriptions
    const emptyItems = invoice.items.filter(item => !item.description.trim());
    if (emptyItems.length > 0) {
      errors.items = 'Please fill in all item descriptions';
    }

    // Check for zero quantities
    const zeroQuantityItems = invoice.items.filter(item => item.quantity <= 0);
    if (zeroQuantityItems.length > 0) {
      errors.items = 'Please set valid quantities for all items';
    }

    // Check for zero prices
    const zeroPriceItems = invoice.items.filter(item => item.rate <= 0);
    if (zeroPriceItems.length > 0) {
      errors.items = 'Please set valid prices for all items';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [invoice]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey)) {
        if (e.key === 's') {
          e.preventDefault();
          handleSaveDraft();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleDownloadPDF();
        } else if (e.key === 'p') {
          e.preventDefault();
          setShowPreview(!showPreview);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPreview]);

  const handleSaveDraft = async () => {
    try {
      await forceSave();
      // TODO: Show success message
    } catch (error) {
      // TODO: Show error message
    }
  };

  const handleDownloadPDF = async () => {
    // Validate invoice first
    const isValid = validateInvoice();
    if (!isValid) {
      // Validation errors are already set by validateInvoice function
      // The validation errors will be displayed in the UI
      return;
    }
    
    try {
      setSaving(true);
      await forceSave();
      // TODO: Implement PDF download functionality
      console.log('Downloading PDF...');
    } catch (error) {
      // TODO: Show error message
    } finally {
      setSaving(false);
    }
  };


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

  // Handle click outside to close currency dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (showCurrencyDropdown) {
        const target = e.target as Element;
        if (!target.closest('[data-currency-dropdown]')) {
          setShowCurrencyDropdown(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showCurrencyDropdown]);

  if (settingsLoading) {
    return (
      <div className="min-h-screen bg-[#0E141B] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#96ff01] mx-auto mb-4"></div>
          <p className="text-neutral-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen flex flex-col">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Create Invoice</h1>
                <p className="text-sm text-muted-foreground">{invoice.invoiceNumber}</p>
              </div>
            </div>

            {/* Right Side Controls */}
            <div className="flex items-center space-x-4">
              {/* Company Setup Warning */}
              {!settingsComplete && (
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
                  <span className="text-sm">{invoice.currency} ({getCurrencySymbol(invoice.currency)})</span>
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
                      {getSupportedCurrencies().map((currency: any) => (
                        <button
                          key={currency.code}
                          onClick={() => {
                            updateInvoice({ currency: currency.code });
                            setShowCurrencyDropdown(false);
                          }}
                          className={`w-full px-3 py-2 text-sm text-left hover:bg-secondary transition-colors first:rounded-t-lg last:rounded-b-lg ${
                            invoice.currency === currency.code ? 'bg-primary/10 text-primary' : 'text-foreground'
                          }`}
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
                  onClick={handleDownloadPDF}
                  disabled={saving || !invoice.client || invoice.items.length === 0 || invoice.totals.total <= 0}
                  className={`btn btn-sm ${
                    !invoice.client || invoice.items.length === 0 || invoice.totals.total <= 0
                      ? 'btn-disabled opacity-50 cursor-not-allowed'
                      : 'btn-primary'
                  }`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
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
                <InvoiceFormEditor
                  invoice={invoice}
                  companySettings={companySettings}
                  isComplete={settingsComplete}
                  formattedAddress={formattedAddress}
                  onUpdate={updateInvoice}
                  validationErrors={validationErrors}
                  customerId={customerId}
                />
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
                      invoice={invoice}
                      companySettings={companySettings}
                      formattedAddress={formattedAddress}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            /* Mobile Tab Layout */
            <div className="w-full overflow-y-auto">
              {mobileTab === 'edit' ? (
                <InvoiceFormEditor
                  invoice={invoice}
                  companySettings={companySettings}
                  isComplete={settingsComplete}
                  formattedAddress={formattedAddress}
                  onUpdate={updateInvoice}
                  validationErrors={validationErrors}
                  customerId={customerId}
                />
              ) : (
                <InvoiceLivePreview
                  invoice={invoice}
                  companySettings={companySettings}
                  formattedAddress={formattedAddress}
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
            <div>Ctrl+Enter: Download PDF</div>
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

export default InvoiceCreatorSplitScreen;
