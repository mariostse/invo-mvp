import React, { forwardRef } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle } from 'lucide-react';

// Input types
export type InputType = 
  | 'text' 
  | 'email' 
  | 'password' 
  | 'number' 
  | 'tel' 
  | 'url' 
  | 'search' 
  | 'date' 
  | 'time' 
  | 'datetime-local';

// Input sizes
export type InputSize = 'sm' | 'md' | 'lg';

// Input states
export type InputState = 'default' | 'error' | 'success' | 'warning';

// Input props interface
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  warning?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: InputSize;
  fullWidth?: boolean;
  required?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

// Input size styles
const inputSizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-base',
  lg: 'px-4 py-3 text-lg'
};

// Input state styles
const inputStates = {
  default: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
  error: 'border-red-300 focus:border-red-500 focus:ring-red-500',
  success: 'border-green-300 focus:border-green-500 focus:ring-green-500',
  warning: 'border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500'
};

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  helperText,
  error,
  success,
  warning,
  leftIcon,
  rightIcon,
  size = 'md',
  fullWidth = false,
  required = false,
  disabled = false,
  loading = false,
  className = '',
  id,
  ...props
}, ref) => {
  // Determine input state
  const getInputState = (): InputState => {
    if (error) return 'error';
    if (success) return 'success';
    if (warning) return 'warning';
    return 'default';
  };

  const inputState = getInputState();
  const isDisabled = disabled || loading;
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const baseInputStyles = `
    w-full rounded-lg border bg-input text-foreground
    placeholder-muted-foreground transition-all duration-150 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-offset-0 border-transparent
    hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)]
    disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed
    ${inputSizes[size]}
    ${inputStates[inputState]}
    ${fullWidth ? 'w-full' : ''}
    ${leftIcon ? 'pl-10' : ''}
    ${rightIcon ? 'pr-10' : ''}
  `;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
      {/* Label */}
      {label && (
        <label 
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input container */}
      <div className="relative">
        {/* Input field */}
        {/* Cast props to any to bridge React vs Motion input drag typings */}
        <motion.input
          ref={ref}
          id={inputId}
          className={baseInputStyles}
          disabled={isDisabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={
            error ? `${inputId}-error` : 
            success ? `${inputId}-success` : 
            warning ? `${inputId}-warning` : 
            helperText ? `${inputId}-helper` : undefined
          }
          {...(props as any)}
        />

        {/* Right icon or status icon */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          {loading ? (
            <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-blue-600 rounded-full" />
          ) : error ? (
            <AlertCircle className="h-4 w-4 text-red-500" />
          ) : success ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : warning ? (
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          ) : rightIcon ? (
            <span className="text-gray-400">{rightIcon}</span>
          ) : null}
        </div>
      </div>

      {/* Helper text */}
      {helperText && !error && !success && !warning && (
        <p 
          id={`${inputId}-helper`}
          className="mt-2 text-sm text-gray-500"
        >
          {helperText}
        </p>
      )}

      {/* Error message */}
      {error && (
        <motion.p
          id={`${inputId}-error`}
          className="mt-2 text-sm text-red-600 flex items-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <AlertCircle className="h-4 w-4 mr-1 flex-shrink-0" />
          {error}
        </motion.p>
      )}

      {/* Success message */}
      {success && (
        <motion.p
          id={`${inputId}-success`}
          className="mt-2 text-sm text-green-600 flex items-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <CheckCircle className="h-4 w-4 mr-1 flex-shrink-0" />
          {success}
        </motion.p>
      )}

      {/* Warning message */}
      {warning && (
        <motion.p
          id={`${inputId}-warning`}
          className="mt-2 text-sm text-yellow-600 flex items-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <AlertCircle className="h-4 w-4 mr-1 flex-shrink-0" />
          {warning}
        </motion.p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
