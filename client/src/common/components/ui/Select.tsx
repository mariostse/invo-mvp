import React, { forwardRef, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, X, Check, Search } from 'lucide-react';

// Select option interface
export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  group?: string;
}

// Select props interface
export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value' | 'size'> {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string | number | readonly string[] | (string | number)[];
  onChange?: (value: string | number | readonly string[] | (string | number)[]) => void;
  multiple?: boolean;
  searchable?: boolean;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

// Select size styles
const selectSizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-base',
  lg: 'px-4 py-3 text-lg'
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  placeholder = 'Select an option',
  options,
  value,
  onChange,
  multiple = false,
  searchable = false,
  error,
  helperText,
  required = false,
  disabled = false,
  loading = false,
  fullWidth = false,
  size = 'md',
  className = '',
  id,
  ...props
}, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedValues, setSelectedValues] = useState<(string | number)[]>(
    multiple ? (Array.isArray(value) ? value.filter(v => typeof v === 'string' || typeof v === 'number') as (string | number)[] : value ? [value as string | number] : []) : []
  );
  const [singleValue, setSingleValue] = useState<string | number | undefined>(
    multiple ? undefined : (Array.isArray(value) ? undefined : value as (string | number | undefined))
  );
  
  const selectRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;

  // Filter options based on search term
  const filteredOptions = options.filter(option =>
    searchable && searchTerm
      ? option.label.toLowerCase().includes(searchTerm.toLowerCase())
      : true
  );

  // Group options if they have groups
  const groupedOptions = filteredOptions.reduce((acc, option) => {
    if (option.group) {
      if (!acc[option.group]) {
        acc[option.group] = [];
      }
      acc[option.group].push(option);
    } else {
      if (!acc['default']) {
        acc['default'] = [];
      }
      acc['default'].push(option);
    }
    return acc;
  }, {} as Record<string, SelectOption[]>);

  // Handle option selection
  const handleOptionSelect = (option: SelectOption) => {
    if (option.disabled) return;

    if (multiple) {
      const newValues = selectedValues.includes(option.value)
        ? selectedValues.filter(v => v !== option.value)
        : [...selectedValues, option.value];
      
      setSelectedValues(newValues);
      onChange?.(newValues);
    } else {
      setSingleValue(option.value);
      onChange?.(option.value);
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  // Handle single value removal
  const handleSingleValueRemove = () => {
    setSingleValue(undefined);
    if (onChange) onChange('');
  };

  // Handle multiple value removal
  const handleMultipleValueRemove = (valueToRemove: string | number) => {
    const newValues = selectedValues.filter(v => v !== valueToRemove);
    setSelectedValues(newValues);
    onChange?.(newValues);
  };

  // Handle multiple values clear
  const handleMultipleValuesClear = () => {
    setSelectedValues([]);
    onChange?.([]);
  };

  // Get display value
  const getDisplayValue = () => {
    if (multiple) {
      if (selectedValues.length === 0) return placeholder;
      if (selectedValues.length === 1) {
        const option = options.find(opt => opt.value === selectedValues[0]);
        return option?.label || placeholder;
      }
      return `${selectedValues.length} items selected`;
    } else {
      if (!singleValue) return placeholder;
      const option = options.find(opt => opt.value === singleValue);
      return option?.label || placeholder;
    }
  };

  // Get selected options for multiple select
  const getSelectedOptions = () => {
    return options.filter(opt => selectedValues.includes(opt.value));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opening
  useEffect(() => {
    if (isOpen && searchable && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen, searchable]);

  const isDisabled = disabled || loading;
  const hasError = !!error;

  const baseSelectStyles = `
    relative w-full rounded-lg border text-foreground
    transition-all duration-150 ease-in-out cursor-pointer border-transparent
    focus:outline-none focus:ring-2 focus:ring-offset-0
    hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)]
    disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed
    ${selectSizes[size]}
    ${hasError 
      ? 'border-destructive focus:border-destructive focus:ring-destructive' 
      : 'border-border focus:border-primary focus:ring-primary'
    }
    ${fullWidth ? 'w-full' : ''}
  `;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
      {/* Label */}
      {label && (
        <label 
          htmlFor={selectId}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Select container */}
      <div ref={selectRef} className="relative">
        {/* Select button */}
        <button
          type="button"
          className={baseSelectStyles}
          style={{ backgroundColor: '#4A5568' }}
          onClick={() => !isDisabled && setIsOpen(!isOpen)}
          disabled={isDisabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={label ? `${selectId}-label` : undefined}
        >
          <div className="flex items-center justify-between">
            <span className={`truncate ${!getDisplayValue() || getDisplayValue() === placeholder ? 'text-gray-500' : ''}`}>
              {getDisplayValue()}
            </span>
            
            {/* Loading spinner */}
            {loading && (
              <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-blue-600 rounded-full ml-2 mr-1" />
            )}
            
            {/* Chevron icon */}
            {!loading && (
              <ChevronDown 
                className={`h-4 w-4 text-gray-400 ml-2 mr-1 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`} 
              />
            )}
          </div>
        </button>

        {/* Selected values display for multiple select */}
        {multiple && selectedValues.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {getSelectedOptions().map(option => (
              <span
                key={option.value}
                className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-secondary text-primary"
              >
                {option.label}
                <button
                  type="button"
                  onClick={() => handleMultipleValueRemove(option.value)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={handleMultipleValuesClear}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-hidden"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              {/* Search input */}
              {searchable && (
                <div className="p-2 border-b border-gray-200">
                  <div className="relative">
                    <Search className="absolute h-4 w-4 text-gray-400" style={{ left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      ref={searchRef}
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search options..."
                      className="w-full px-4 py-2 text-sm border border-border rounded-full text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary"
                      style={{ paddingLeft: '48px', backgroundColor: '#4A5568' }}
                    />
                  </div>
                </div>
              )}

              {/* Options list */}
              <div className="max-h-48 overflow-y-auto">
                {Object.entries(groupedOptions).map(([groupName, groupOptions]) => (
                  <div key={groupName}>
                    {/* Group label */}
                    {groupName !== 'default' && (
                      <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide bg-secondary">
                        {groupName}
                      </div>
                    )}
                    
                    {/* Group options */}
                    {groupOptions.map(option => {
                      const isSelected = multiple 
                        ? selectedValues.includes(option.value)
                        : singleValue === option.value;
                      
                      return (
                        <button
                          key={option.value}
                          type="button"
                          className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                            isSelected ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                          } ${option.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          style={{ backgroundColor: isSelected ? undefined : '#4A5568' }}
                          onClick={() => handleOptionSelect(option)}
                          disabled={option.disabled}
                        >
                          <div className="flex items-center justify-between">
                            <span className="truncate">{option.label}</span>
                            {isSelected && (
                              <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
                
                {/* No options message */}
                {filteredOptions.length === 0 && (
                  <div className="px-3 py-2 text-sm text-gray-500 text-center">
                    No options found
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Helper text */}
      {helperText && !error && (
        <p className="mt-2 text-sm text-gray-500">
          {helperText}
        </p>
      )}

      {/* Error message */}
      {error && (
        <motion.p
          className="mt-2 text-sm text-red-600 flex items-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-red-500 mr-1">⚠</span>
          {error}
        </motion.p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
