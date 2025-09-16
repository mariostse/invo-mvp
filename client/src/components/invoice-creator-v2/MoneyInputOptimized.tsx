import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { DollarSign, AlertCircle } from 'lucide-react';

interface MoneyInputOptimizedProps {
  value: number;
  onChange: (value: number) => void;
  currency?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  precision?: number;
  showCurrencySymbol?: boolean;
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  validation?: (value: number) => string | null;
}

export const MoneyInputOptimized: React.FC<MoneyInputOptimizedProps> = ({
  value,
  onChange,
  currency = 'USD',
  placeholder = '0.00',
  className = '',
  disabled = false,
  min = 0,
  max,
  precision = 2,
  showCurrencySymbol = true,
  autoFocus = false,
  onFocus,
  onBlur,
  validation
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Currency formatting
  const formatCurrency = useCallback((amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: precision,
      maximumFractionDigits: precision
    }).format(amount);
  }, [currency, precision]);

  const getCurrencySymbol = useCallback((): string => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      currencyDisplay: 'symbol'
    });
    return formatter.formatToParts(0).find(part => part.type === 'currency')?.value || '$';
  }, [currency]);

  // Update display value when value prop changes
  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(value.toFixed(precision));
    }
  }, [value, precision, isFocused]);

  // Auto focus if requested
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Allow only numbers, decimal point, and basic editing
    const cleanValue = inputValue.replace(/[^\d.]/g, '');
    
    // Prevent multiple decimal points
    const decimalCount = (cleanValue.match(/\./g) || []).length;
    if (decimalCount > 1) return;
    
    // Limit decimal places
    const parts = cleanValue.split('.');
    if (parts[1] && parts[1].length > precision) return;
    
    setDisplayValue(cleanValue);
    
    // Convert to number and validate
    const numValue = parseFloat(cleanValue) || 0;
    
    // Apply min/max constraints
    let constrainedValue = numValue;
    if (min !== undefined && constrainedValue < min) constrainedValue = min;
    if (max !== undefined && constrainedValue > max) constrainedValue = max;
    
    // Validate
    if (validation) {
      const validationError = validation(constrainedValue);
      setError(validationError);
    } else {
      setError(null);
    }
    
    onChange(constrainedValue);
  };

  const handleFocus = () => {
    setIsFocused(true);
    setDisplayValue(value === 0 ? '' : value.toString());
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    
    // Format the value properly
    const numValue = parseFloat(displayValue) || 0;
    setDisplayValue(numValue.toFixed(precision));
    
    // Final validation
    if (validation) {
      const validationError = validation(numValue);
      setError(validationError);
    }
    
    onBlur?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow: backspace, delete, tab, escape, enter
    if ([8, 9, 27, 13, 46].indexOf(e.keyCode) !== -1 ||
        // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
        (e.keyCode === 65 && e.ctrlKey === true) ||
        (e.keyCode === 67 && e.ctrlKey === true) ||
        (e.keyCode === 86 && e.ctrlKey === true) ||
        (e.keyCode === 88 && e.ctrlKey === true) ||
        // Allow: home, end, left, right, down, up
        (e.keyCode >= 35 && e.keyCode <= 40)) {
      return;
    }
    
    // Ensure that it is a number or decimal point and stop the keypress
    if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && 
        (e.keyCode < 96 || e.keyCode > 105) && 
        e.keyCode !== 190 && e.keyCode !== 110) {
      e.preventDefault();
    }
  };

  const currencySymbol = getCurrencySymbol();
  const formattedValue = isFocused ? displayValue : formatCurrency(value);

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        {showCurrencySymbol && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground pointer-events-none">
            {currencySymbol}
          </div>
        )}
        
        <input
          ref={inputRef}
          type="text"
          value={isFocused ? displayValue : value.toFixed(precision)}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full px-4 py-2 text-foreground border border-border rounded-lg
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            placeholder-muted-foreground transition-colors duration-200
            ${showCurrencySymbol ? 'pl-8' : 'pl-4'}
            ${error ? 'border-destructive ring-2 ring-destructive' : ''}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            font-mono text-right
          `}
          style={{ backgroundColor: '#4A5568' }}
        />
        
        {/* Formatted display overlay when not focused */}
        {!isFocused && value > 0 && (
          <div className={`
            absolute inset-0 flex items-center justify-end px-4 pointer-events-none
            ${showCurrencySymbol ? 'pr-4' : 'pr-4'}
            text-foreground font-mono
          `}>
            {isFocused ? '' : formattedValue.replace(currencySymbol, '').trim()}
          </div>
        )}
      </div>
      
      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-1 mt-1 text-destructive text-sm"
        >
          <AlertCircle className="w-3 h-3" />
          <span>{error}</span>
        </motion.div>
      )}
      
      {/* Formatting hint */}
      {isFocused && !error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-muted-foreground mt-1"
        >
          Enter amount in {currency}
        </motion.div>
      )}
    </div>
  );
};
