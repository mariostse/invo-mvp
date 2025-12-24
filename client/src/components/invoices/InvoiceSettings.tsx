import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  DollarSign, 
  Percent, 
  FileText, 
  Hash, 
  Clock, 
  AlertCircle, 
  CheckCircle,
  Info,
  Settings,
  Save,
  RotateCcw
} from 'lucide-react';
import { Input, Select, Button, Textarea, Tooltip } from '../index';

interface InvoiceSettings {
  // Dates
  issueDate: Date;
  dueDate: Date;
  
  // Payment & Business
  paymentTerms: number;
  currency: string;
  referenceNumber?: string;
  purchaseOrderNumber?: string;
  
  // Financial
  invoiceDiscountPercentage: number;
  invoiceDiscountAmount: number;
  applyDiscountToSubtotal: boolean;
  
  // Content
  notes?: string;
  terms?: string;
  
  // Auto-calculation settings
  autoCalculateDueDate: boolean;
  autoCalculateDiscount: boolean;
}

interface InvoiceSettingsProps {
  settings: InvoiceSettings;
  onSettingsChange: (settings: InvoiceSettings) => void;
}

// Currency options
const currencyOptions = [
  { value: 'USD', label: 'USD ($)', symbol: '$' },
  { value: 'EUR', label: 'EUR (€)', symbol: '€' },
  { value: 'GBP', label: 'GBP (£)', symbol: '£' },
  { value: 'CAD', label: 'CAD (C$)', symbol: 'C$' },
  { value: 'AUD', label: 'AUD (A$)', symbol: 'A$' },
  { value: 'JPY', label: 'JPY (¥)', symbol: '¥' },
  { value: 'CHF', label: 'CHF (CHF)', symbol: 'CHF' },
  { value: 'SEK', label: 'SEK (kr)', symbol: 'kr' },
  { value: 'NOK', label: 'NOK (kr)', symbol: 'kr' },
  { value: 'DKK', label: 'DKK (kr)', symbol: 'kr' }
];

// Payment terms options
const paymentTermsOptions = [
  { value: 0, label: 'Due on receipt' },
  { value: 7, label: 'Net 7 days' },
  { value: 10, label: 'Net 10 days' },
  { value: 15, label: 'Net 15 days' },
  { value: 30, label: 'Net 30 days' },
  { value: 45, label: 'Net 45 days' },
  { value: 60, label: 'Net 60 days' },
  { value: 90, label: 'Net 90 days' }
];

const InvoiceSettingsComponent: React.FC<InvoiceSettingsProps> = ({
  settings,
  onSettingsChange
}) => {
  const [localSettings, setLocalSettings] = useState<InvoiceSettings>(settings);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'amount'>('percentage');

  // Check for changes
  useEffect(() => {
    const changed = JSON.stringify(localSettings) !== JSON.stringify(settings);
    setHasChanges(changed);
  }, [localSettings, settings]);

  // Update local settings when props change
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  // Auto-calculate due date when payment terms change
  useEffect(() => {
    if (localSettings.autoCalculateDueDate && localSettings.paymentTerms > 0) {
      const newDueDate = new Date(localSettings.issueDate);
      newDueDate.setDate(newDueDate.getDate() + localSettings.paymentTerms);
      setLocalSettings(prev => ({ ...prev, dueDate: newDueDate }));
    }
  }, [localSettings.paymentTerms, localSettings.issueDate, localSettings.autoCalculateDueDate]);

  // Auto-calculate discount amount when percentage changes
  useEffect(() => {
    if (localSettings.autoCalculateDiscount && discountType === 'percentage') {
      // This would typically use the invoice subtotal
      // For now, we'll just update the amount field
      setLocalSettings(prev => ({ ...prev, invoiceDiscountAmount: 0 }));
    }
  }, [localSettings.invoiceDiscountPercentage, localSettings.autoCalculateDiscount, discountType]);

  // Handle setting changes
  const handleSettingChange = useCallback((key: keyof InvoiceSettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  // Handle date changes
  const handleDateChange = useCallback((key: 'issueDate' | 'dueDate', value: string) => {
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      handleSettingChange(key, date);
    }
  }, [handleSettingChange]);

  // Calculate due date from payment terms
  const calculateDueDate = useCallback((issueDate: Date, terms: number): Date => {
    if (terms === 0) return issueDate;
    
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + terms);
    return dueDate;
  }, []);

  // Apply settings
  const applySettings = useCallback(() => {
    onSettingsChange(localSettings);
    setHasChanges(false);
  }, [localSettings, onSettingsChange]);

  // Reset to original settings
  const resetSettings = useCallback(() => {
    setLocalSettings(settings);
    setHasChanges(false);
  }, [settings]);

  // Format currency
  const formatCurrency = useCallback((amount: number): string => {
    const currency = localSettings.currency || 'USD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, [localSettings.currency]);

  // Get currency symbol
  const getCurrencySymbol = useCallback((): string => {
    const currency = currencyOptions.find(c => c.value === localSettings.currency);
    return currency?.symbol || '$';
  }, [localSettings.currency]);

  // Validate settings
  const validateSettings = useCallback((): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!localSettings.issueDate) {
      errors.push('Issue date is required');
    }

    if (!localSettings.dueDate) {
      errors.push('Due date is required');
    }

    if (localSettings.issueDate && localSettings.dueDate && 
        localSettings.dueDate < localSettings.issueDate) {
      errors.push('Due date cannot be before issue date');
    }

    if (localSettings.invoiceDiscountPercentage < 0 || localSettings.invoiceDiscountPercentage > 100) {
      errors.push('Discount percentage must be between 0 and 100');
    }

    if (localSettings.invoiceDiscountAmount < 0) {
      errors.push('Discount amount cannot be negative');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, [localSettings]);

  const validation = validateSettings();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-900">Invoice Settings</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          {hasChanges && (
            <div className="flex items-center space-x-2 text-sm">
              <AlertCircle className="w-4 h-4 text-yellow-500" />
              <span className="text-yellow-700">Unsaved changes</span>
            </div>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={resetSettings}
            disabled={!hasChanges}
            className="flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </Button>
          
          <Button
            variant="primary"
            size="sm"
            onClick={applySettings}
            disabled={!hasChanges || !validation.isValid}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Apply</span>
          </Button>
        </div>
      </div>

      {/* Validation Errors */}
      {!validation.isValid && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <div className="flex items-center space-x-2 mb-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="font-medium text-red-800">Please fix the following errors:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
            {validation.errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Basic Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Basic Information</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Issue Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Issue Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="date"
                value={localSettings.issueDate.toISOString().split('T')[0]}
                onChange={(e) => handleDateChange('issueDate', e.target.value)}
                className=""
                required
              />
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Due Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="date"
                value={localSettings.dueDate.toISOString().split('T')[0]}
                onChange={(e) => handleDateChange('dueDate', e.target.value)}
                className=""
                required
              />
            </div>
          </div>

          {/* Payment Terms */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Terms
            </label>
            <div className="flex items-center space-x-2">
              <Select
                value={localSettings.paymentTerms}
                onChange={(value) => handleSettingChange('paymentTerms', parseInt(value as string))}
                className="flex-1"
                options={paymentTermsOptions}
              />
              
              <Tooltip title="Auto-calculate due date from payment terms">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSettingChange('autoCalculateDueDate', !localSettings.autoCalculateDueDate)}
                  className={`p-2 ${localSettings.autoCalculateDueDate ? 'bg-blue-100 text-blue-600' : ''}`}
                >
                  <Clock className="w-4 h-4" />
                </Button>
              </Tooltip>
            </div>
            
            {localSettings.autoCalculateDueDate && (
              <p className="text-xs text-gray-500 mt-1">
                Due date will automatically update when payment terms change
              </p>
            )}
          </div>

          {/* Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <Select
              value={localSettings.currency}
              onChange={(value) => handleSettingChange('currency', value as string)}
              options={currencyOptions}
            />
          </div>
        </div>
      </div>

      {/* Reference Numbers */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Reference Information</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Reference Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference Number
            </label>
            <div className="relative">
              <Input
                type="text"
                placeholder="e.g., REF-2024-001"
                value={localSettings.referenceNumber || ''}
                onChange={(e) => handleSettingChange('referenceNumber', e.target.value)}
                className=""
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Internal reference for tracking
            </p>
          </div>

          {/* Purchase Order Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Purchase Order Number
            </label>
            <div className="relative">
              <Input
                type="text"
                placeholder="e.g., PO-2024-001"
                value={localSettings.purchaseOrderNumber || ''}
                onChange={(e) => handleSettingChange('purchaseOrderNumber', e.target.value)}
                className=""
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Customer's purchase order reference
            </p>
          </div>
        </div>
      </div>

      {/* Invoice Discount */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Invoice Discount</h4>
        
        <div className="space-y-4">
          {/* Discount Type Toggle */}
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                value="percentage"
                checked={discountType === 'percentage'}
                onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'amount')}
                className="text-primary focus:ring-primary"
              />
              <span className="text-sm font-medium text-gray-700">Percentage</span>
            </label>
            
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                value="amount"
                checked={discountType === 'amount'}
                onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'amount')}
                className="text-primary focus:ring-primary"
              />
              <span className="text-sm font-medium text-gray-700">Fixed Amount</span>
            </label>
          </div>

          {/* Discount Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {discountType === 'percentage' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discount Percentage
                </label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="0.00"
                    value={localSettings.invoiceDiscountPercentage || ''}
                    onChange={(e) => handleSettingChange('invoiceDiscountPercentage', parseFloat(e.target.value) || 0)}
                    className=""
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Percentage discount applied to invoice total
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discount Amount
                </label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={localSettings.invoiceDiscountAmount || ''}
                    onChange={(e) => handleSettingChange('invoiceDiscountAmount', parseFloat(e.target.value) || 0)}
                    className="pl-10"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Fixed amount discount applied to invoice total
                </p>
              </div>
            )}

            {/* Apply to Subtotal Toggle */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="applyToSubtotal"
                checked={localSettings.applyDiscountToSubtotal}
                onChange={(e) => handleSettingChange('applyDiscountToSubtotal', e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <label htmlFor="applyToSubtotal" className="text-sm font-medium text-gray-700">
                Apply discount to subtotal (before tax)
              </label>
            </div>
          </div>

          {/* Auto-calculate Toggle */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="autoCalculateDiscount"
              checked={localSettings.autoCalculateDiscount}
              onChange={(e) => handleSettingChange('autoCalculateDiscount', e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="autoCalculateDiscount" className="text-sm font-medium text-gray-700">
              Auto-calculate discount amount from percentage
            </label>
          </div>
        </div>
      </div>

      {/* Content Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Content & Terms</h4>
        
        <div className="space-y-6">
          {/* Invoice Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Invoice Notes / Memo
            </label>
            <Textarea
              placeholder="Add any additional notes or instructions for the customer..."
              value={localSettings.notes || ''}
              onChange={(e) => handleSettingChange('notes', e.target.value)}
              rows={3}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-1">
              These notes will appear on the invoice above the line items
            </p>
          </div>

          {/* Terms and Conditions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Terms and Conditions
            </label>
            <Textarea
              placeholder="Enter your payment terms, delivery conditions, or other terms..."
              value={localSettings.terms || ''}
              onChange={(e) => handleSettingChange('terms', e.target.value)}
              rows={4}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-1">
              These terms will appear at the bottom of the invoice
            </p>
          </div>
        </div>
      </div>

      {/* Advanced Settings Toggle */}
      <div className="text-center">
        <Button
          variant="ghost"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
        >
          <Settings className="w-4 h-4" />
          <span>{showAdvanced ? 'Hide' : 'Show'} Advanced Settings</span>
        </Button>
      </div>

      {/* Advanced Settings */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <h4 className="text-md font-medium text-gray-900 mb-4">Advanced Settings</h4>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="autoCalculateDueDate"
                  checked={localSettings.autoCalculateDueDate}
                  onChange={(e) => handleSettingChange('autoCalculateDueDate', e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <label htmlFor="autoCalculateDueDate" className="text-sm font-medium text-gray-700">
                  Automatically calculate due date from payment terms
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="autoCalculateDiscount"
                  checked={localSettings.autoCalculateDiscount}
                  onChange={(e) => handleSettingChange('autoCalculateDiscount', e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <label htmlFor="autoCalculateDiscount" className="text-sm font-medium text-gray-700">
                  Automatically calculate discount amount from percentage
                </label>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Settings Summary</p>
            <ul className="space-y-1 text-blue-700">
              <li>• Invoice will be due {localSettings.paymentTerms === 0 ? 'on receipt' : `in ${localSettings.paymentTerms} days`}</li>
              <li>• Currency: {localSettings.currency} ({getCurrencySymbol()})</li>
              {localSettings.invoiceDiscountPercentage > 0 && (
                <li>• {localSettings.invoiceDiscountPercentage}% discount will be applied</li>
              )}
              {localSettings.invoiceDiscountAmount > 0 && (
                <li>• {formatCurrency(localSettings.invoiceDiscountAmount)} discount will be applied</li>
              )}
              {localSettings.notes && <li>• Custom notes will be included</li>}
              {localSettings.terms && <li>• Terms and conditions will be included</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceSettingsComponent;