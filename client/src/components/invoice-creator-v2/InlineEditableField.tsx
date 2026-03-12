import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Edit3, Check, X, AlertCircle } from 'lucide-react';
import { Input } from '../index';
import { isMinimalInvoiceEmailValid } from '../../common/utils/validation';

interface InlineEditableFieldProps {
  value: string | number;
  onSave: (value: string | number) => void;
  type?: 'text' | 'number' | 'email' | 'tel' | 'date';
  placeholder?: string;
  className?: string;
  displayClassName?: string;
  inputClassName?: string;
  validation?: (value: string | number) => string | null;
  formatDisplay?: (value: string | number) => string;
  multiline?: boolean;
  rows?: number;
  disabled?: boolean;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
}

export const InlineEditableField: React.FC<InlineEditableFieldProps> = ({
  value,
  onSave,
  type = 'text',
  placeholder = 'Click to edit...',
  className = '',
  displayClassName = '',
  inputClassName = '',
  validation,
  formatDisplay,
  multiline = false,
  rows = 3,
  disabled = false,
  required = false,
  min,
  max,
  step
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);

  // Update edit value when prop value changes
  useEffect(() => {
    if (!isEditing) {
      setEditValue(value);
    }
  }, [value, isEditing]);

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (type === 'text' && inputRef.current instanceof HTMLInputElement) {
        inputRef.current.select();
      }
    }
  }, [isEditing, type]);

  // Handle validation
  const validateValue = useCallback((val: string | number): string | null => {
    if (required && (!val || val.toString().trim() === '')) {
      return 'This field is required';
    }

    if (type === 'email' && val && val.toString().trim() !== '') {
      if (!isMinimalInvoiceEmailValid(val.toString())) {
        return 'Email Invalid';
      }
    }
    
    if (validation) {
      return validation(val);
    }
    
    return null;
  }, [required, validation]);

  const handleStartEdit = () => {
    if (disabled) return;
    setIsEditing(true);
    setError(null);
  };

  const handleSave = () => {
    const validationError = validateValue(editValue);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSave(editValue);
    setIsEditing(false);
    setError(null);
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Enter' && multiline && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      isEditing &&
      inputRef.current &&
      displayRef.current &&
      !inputRef.current.contains(e.target as Node) &&
      !displayRef.current.contains(e.target as Node)
    ) {
      handleSave();
    }
  }, [isEditing]);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  const displayValue = formatDisplay ? formatDisplay(value) : value.toString();
  const isEmpty = !value || value.toString().trim() === '';

  if (isEditing) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`relative ${className}`}
        ref={displayRef}
      >
        <div className="flex items-start space-x-2">
          <div className="flex-1">
            {multiline ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                rows={rows}
                className={`w-full px-3 py-2 text-foreground border border-primary rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary placeholder-muted-foreground resize-none ${inputClassName}`}
                style={{ backgroundColor: '#4A5568' }}
              />
            ) : (
              <Input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type={type}
                value={editValue}
                onChange={(e) => {
                  const nextValue = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
                  setEditValue(nextValue);
                  setError(validateValue(nextValue));
                }}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                min={min}
                max={max}
                step={step}
                className={`text-foreground ${
                  error ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : 'border-primary focus:ring-primary focus:border-primary'
                } ${inputClassName}`}
              />
            )}
            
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
          </div>
          
          <div className="flex items-center space-x-1 mt-2">
            <button
              onClick={handleSave}
              className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
              title="Save"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancel}
              className="p-1 text-muted-foreground hover:bg-secondary rounded transition-colors"
              title="Cancel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {multiline && (
          <div className="mt-2 text-xs text-muted-foreground">
            Press Ctrl+Enter to save, Escape to cancel
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`group cursor-pointer transition-all duration-200 ${className} ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      }`}
      onClick={handleStartEdit}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
    >
      <div className={`relative ${displayClassName}`}>
        <div className={`${isEmpty ? 'text-muted-foreground italic' : 'text-foreground'} ${
          isHovered && !disabled ? 'bg-secondary' : ''
        } transition-colors duration-200 rounded px-2 py-1 -mx-2 -my-1`}>
          {isEmpty ? placeholder : displayValue}
        </div>
        
        <AnimatePresence>
          {isHovered && !disabled && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute -top-1 -right-1 bg-primary text-primary-foreground p-1 rounded-full shadow-lg"
            >
              <Edit3 className="w-3 h-3" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
