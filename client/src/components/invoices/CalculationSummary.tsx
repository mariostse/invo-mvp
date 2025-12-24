import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Percent, 
  DollarSign, 
  Minus, 
  Plus, 
  Info, 
  AlertCircle,
  CheckCircle,
  TrendingDown,
  Receipt,
  HelpCircle
} from 'lucide-react';
import { Input, Button, Tooltip } from '../index';

interface DiscountData {
  type: 'percentage' | 'amount';
  value: number;
  amount: number;
  applyToSubtotal: boolean;
}

interface TaxData {
  rate: number;
  amount: number;
  applyToSubtotal: boolean;
  description?: string;
}

interface CalculationSummaryProps {
  subtotal: number;
  discount: DiscountData;
  tax: TaxData;
  total: number;
  currency: string;
  onDiscountChange: (discount: DiscountData) => void;
  onTaxChange: (tax: TaxData) => void;
}

export const CalculationSummary: React.FC<CalculationSummaryProps> = ({
  subtotal,
  discount,
  tax,
  total,
  currency,
  onDiscountChange,
  onTaxChange
}) => {
  const [localDiscount, setLocalDiscount] = useState<DiscountData>(discount);
  const [localTax, setLocalTax] = useState<TaxData>(tax);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [isEditing, setIsEditing] = useState<'discount' | 'tax' | null>(null);

  // Update local state when props change
  useEffect(() => {
    setLocalDiscount(discount);
    setLocalTax(tax);
  }, [discount, tax]);

  // Calculate discount amount from percentage
  const calculateDiscountAmount = useCallback((type: 'percentage' | 'amount', value: number): number => {
    if (type === 'percentage') {
      return (subtotal * value) / 100;
    }
    return value;
  }, [subtotal]);

  // Calculate tax amount
  const calculateTaxAmount = useCallback((rate: number, applyToSubtotal: boolean): number => {
    const baseAmount = applyToSubtotal ? subtotal : (subtotal - localDiscount.amount);
    return (baseAmount * rate) / 100;
  }, [subtotal, localDiscount.amount]);

  // Calculate final total
  const calculateTotal = useCallback((): number => {
    const discountAmount = calculateDiscountAmount(localDiscount.type, localDiscount.value);
    const taxAmount = calculateTaxAmount(localTax.rate, localTax.applyToSubtotal);
    
    let baseAmount = subtotal;
    
    if (localDiscount.applyToSubtotal) {
      baseAmount -= discountAmount;
    }
    
    if (localTax.applyToSubtotal) {
      baseAmount += taxAmount;
    } else {
      baseAmount = baseAmount - discountAmount + taxAmount;
    }
    
    return baseAmount;
  }, [subtotal, localDiscount, localTax, calculateDiscountAmount, calculateTaxAmount]);

  // Handle discount type change
  const handleDiscountTypeChange = useCallback((type: 'percentage' | 'amount') => {
    const newDiscount = { ...localDiscount, type };
    setLocalDiscount(newDiscount);
    onDiscountChange(newDiscount);
  }, [localDiscount, onDiscountChange]);

  // Handle discount value change
  const handleDiscountValueChange = useCallback((value: number) => {
    const amount = calculateDiscountAmount(localDiscount.type, value);
    const newDiscount = { ...localDiscount, value, amount };
    setLocalDiscount(newDiscount);
    onDiscountChange(newDiscount);
  }, [localDiscount, calculateDiscountAmount, onDiscountChange]);

  // Handle discount apply to subtotal change
  const handleDiscountApplyChange = useCallback((applyToSubtotal: boolean) => {
    const newDiscount = { ...localDiscount, applyToSubtotal };
    setLocalDiscount(newDiscount);
    onDiscountChange(newDiscount);
  }, [localDiscount, onDiscountChange]);

  // Handle tax rate change
  const handleTaxRateChange = useCallback((rate: number) => {
    const amount = calculateTaxAmount(rate, localTax.applyToSubtotal);
    const newTax = { ...localTax, rate, amount };
    setLocalTax(newTax);
    onTaxChange(newTax);
  }, [localTax, calculateTaxAmount, onTaxChange]);

  // Handle tax apply to subtotal change
  const handleTaxApplyChange = useCallback((applyToSubtotal: boolean) => {
    const amount = calculateTaxAmount(localTax.rate, applyToSubtotal);
    const newTax = { ...localTax, applyToSubtotal, amount };
    setLocalTax(newTax);
    onTaxChange(newTax);
  }, [localTax, calculateTaxAmount, onTaxChange]);

  // Format currency
  const formatCurrency = useCallback((amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, [currency]);

  // Format percentage
  const formatPercentage = useCallback((value: number): string => {
    return `${value.toFixed(2)}%`;
  }, []);

  // Get currency symbol
  const getCurrencySymbol = useCallback((): string => {
    const symbols: { [key: string]: string } = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'CAD': 'C$',
      'AUD': 'A$',
      'JPY': '¥'
    };
    return symbols[currency] || '$';
  }, [currency]);

  // Validate inputs
  const validateDiscount = useCallback((): { isValid: boolean; error?: string } => {
    if (localDiscount.type === 'percentage' && (localDiscount.value < 0 || localDiscount.value > 100)) {
      return { isValid: false, error: 'Discount percentage must be between 0 and 100' };
    }
    if (localDiscount.type === 'amount' && localDiscount.value < 0) {
      return { isValid: false, error: 'Discount amount cannot be negative' };
    }
    if (localDiscount.type === 'amount' && localDiscount.value > subtotal) {
      return { isValid: false, error: 'Discount amount cannot exceed subtotal' };
    }
    return { isValid: true };
  }, [localDiscount, subtotal]);

  const validateTax = useCallback((): { isValid: boolean; error?: string } => {
    if (localTax.rate < 0 || localTax.rate > 100) {
      return { isValid: false, error: 'Tax rate must be between 0 and 100' };
    }
    return { isValid: true };
  }, [localTax.rate]);

  const discountValidation = validateDiscount();
  const taxValidation = validateTax();
  const calculatedTotal = calculateTotal();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Calculator className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-900">Calculation Summary</h3>
        </div>
        
        <Tooltip title="Show detailed breakdown">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowBreakdown(!showBreakdown)}
            className={`p-2 ${showBreakdown ? 'bg-blue-100 text-blue-600' : ''}`}
          >
            <Info className="w-4 h-4" />
          </Button>
        </Tooltip>
      </div>

      {/* Main Calculation Display */}
      <div className="space-y-4">
        {/* Subtotal */}
        <div className="flex items-center justify-between py-3 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <Receipt className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Subtotal</span>
          </div>
          <span className="text-lg font-medium text-gray-900">
            {formatCurrency(subtotal)}
          </span>
        </div>

        {/* Discount Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingDown className="w-4 h-4 text-red-400" />
              <span className="text-gray-600">Discount</span>
              {!discountValidation.isValid && (
                <AlertCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {localDiscount.type === 'percentage' 
                  ? formatPercentage(localDiscount.value)
                  : formatCurrency(localDiscount.value)
                }
              </span>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(isEditing === 'discount' ? null : 'discount')}
                className="p-1 h-6 w-6"
              >
                {isEditing === 'discount' ? <CheckCircle className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
              </Button>
            </div>
          </div>

          {/* Discount Inputs */}
          <AnimatePresence>
            {isEditing === 'discount' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gray-50 rounded-lg p-4 space-y-3"
              >
                {/* Discount Type Toggle */}
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="percentage"
                      checked={localDiscount.type === 'percentage'}
                      onChange={(e) => handleDiscountTypeChange(e.target.value as 'percentage' | 'amount')}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-gray-700">Percentage</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="amount"
                      checked={localDiscount.type === 'amount'}
                      onChange={(e) => handleDiscountTypeChange(e.target.value as 'percentage' | 'amount')}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-gray-700">Fixed Amount</span>
                  </label>
                </div>

                {/* Discount Value Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {localDiscount.type === 'percentage' ? 'Discount Percentage' : 'Discount Amount'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max={localDiscount.type === 'percentage' ? 100 : undefined}
                      step={localDiscount.type === 'percentage' ? 0.01 : 0.01}
                      placeholder="0.00"
                      value={localDiscount.value || ''}
                      onChange={(e) => handleDiscountValueChange(parseFloat(e.target.value) || 0)}
                      className={`form-field form-field-dark ${!discountValidation.isValid ? 'border-red-500' : ''}`}
                    />
                  </div>
                  
                  {/* Validation Error */}
                  {!discountValidation.isValid && (
                    <p className="text-xs text-red-600 mt-1">{discountValidation.error}</p>
                  )}
                </div>

                {/* Apply to Subtotal Toggle */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="applyDiscountToSubtotal"
                    checked={localDiscount.applyToSubtotal}
                    onChange={(e) => handleDiscountApplyChange(e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="applyDiscountToSubtotal" className="text-sm text-gray-700">
                    Apply discount to subtotal (before tax)
                  </label>
                </div>

                {/* Discount Amount Display */}
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Discount Amount:</span>
                    <span className="font-medium text-red-600">
                      -{formatCurrency(localDiscount.amount)}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Discount Amount Display (when not editing) */}
          {isEditing !== 'discount' && localDiscount.amount > 0 && (
            <div className="flex items-center justify-between py-2 px-3 bg-red-50 rounded-lg">
              <span className="text-sm text-red-700">Discount Amount</span>
              <span className="text-sm font-medium text-red-700">
                -{formatCurrency(localDiscount.amount)}
              </span>
            </div>
          )}
        </div>

        {/* Tax Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Percent className="w-4 h-4 text-blue-400" />
              <span className="text-gray-600">Tax</span>
              {!taxValidation.isValid && (
                <AlertCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {formatPercentage(localTax.rate)}
              </span>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(isEditing === 'tax' ? null : 'tax')}
                className="p-1 h-6 w-6"
              >
                {isEditing === 'tax' ? <CheckCircle className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
              </Button>
            </div>
          </div>

          {/* Tax Inputs */}
          <AnimatePresence>
            {isEditing === 'tax' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gray-50 rounded-lg p-4 space-y-3"
              >
                {/* Tax Rate Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax Rate
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      placeholder="0.00"
                      value={localTax.rate || ''}
                      onChange={(e) => handleTaxRateChange(parseFloat(e.target.value) || 0)}
                      className={`form-field form-field-dark ${!taxValidation.isValid ? 'border-red-500' : ''}`}
                    />
                  </div>
                  
                  {/* Validation Error */}
                  {!taxValidation.isValid && (
                    <p className="text-xs text-red-600 mt-1">{taxValidation.error}</p>
                  )}
                </div>

                {/* Apply to Subtotal Toggle */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="applyTaxToSubtotal"
                    checked={localTax.applyToSubtotal}
                    onChange={(e) => handleTaxApplyChange(e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="applyTaxToSubtotal" className="text-sm text-gray-700">
                    Apply tax to subtotal (before discount)
                  </label>
                </div>

                {/* Tax Amount Display */}
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Tax Amount:</span>
                    <span className="font-medium text-blue-600">
                      {formatCurrency(localTax.amount)}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tax Amount Display (when not editing) */}
          {isEditing !== 'tax' && localTax.amount > 0 && (
            <div className="flex items-center justify-between py-2 px-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-blue-700">Tax Amount</span>
              <span className="text-sm font-medium text-blue-700">
                {formatCurrency(localTax.amount)}
              </span>
            </div>
          )}
        </div>

        {/* Total */}
        <div className="flex items-center justify-between py-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-primary" />
            <span className="text-lg font-semibold text-gray-900">Total</span>
          </div>
          <span className="text-3xl font-bold text-primary">
            {formatCurrency(calculatedTotal)}
          </span>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <AnimatePresence>
        {showBreakdown && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 pt-6 border-t border-gray-200"
          >
            <h4 className="text-sm font-medium text-gray-700 mb-3">Calculation Breakdown</h4>
            
            <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              
              {localDiscount.amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount ({localDiscount.type === 'percentage' ? formatPercentage(localDiscount.value) : formatCurrency(localDiscount.value)}):</span>
                  <span className="font-medium text-red-600">-{formatCurrency(localDiscount.amount)}</span>
                </div>
              )}
              
              {localTax.amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax ({formatPercentage(localTax.rate)}):</span>
                  <span className="font-medium text-blue-600">+{formatCurrency(localTax.amount)}</span>
                </div>
              )}
              
              <div className="border-t border-gray-200 pt-2">
                <div className="flex justify-between font-medium">
                  <span>Total:</span>
                  <span>{formatCurrency(calculatedTotal)}</span>
                </div>
              </div>
            </div>

            {/* Calculation Notes */}
            <div className="mt-3 text-xs text-gray-500 space-y-1">
              <p>• Discount is applied {localDiscount.applyToSubtotal ? 'before' : 'after'} tax calculation</p>
              <p>• Tax is calculated {localTax.applyToSubtotal ? 'on subtotal' : 'on amount after discount'}</p>
              {localDiscount.amount > 0 && (
                <p>• Final amount: {formatCurrency(subtotal)} - {formatCurrency(localDiscount.amount)} + {formatCurrency(localTax.amount)} = {formatCurrency(calculatedTotal)}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Tooltip */}
      <div className="mt-4 flex items-center justify-center">
        <Tooltip title="Click the + buttons to edit discount and tax settings">
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <HelpCircle className="w-3 h-3" />
            <span>Click + to edit calculations</span>
          </div>
        </Tooltip>
      </div>
    </div>
  );
};

export default CalculationSummary;