import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  ValidationRule,
  ValidationError,
  ValidationResult,
  validateField as validateFieldUtil,
  validateFields,
  getFieldError,
  isFormValid
} from '../common/utils/validation';

// Utility function to extract error messages
const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// Form validation hook interface
export interface UseFormValidationReturn<T> {
  // Form data and state
  formData: T;
  errors: ValidationError[];
  isValid: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
  
  // Actions
  setFieldValue: (field: keyof T, value: any) => void;
  setFieldError: (field: keyof T, message: string) => void;
  clearFieldError: (field: keyof T) => void;
  clearAllErrors: () => void;
  validateField: (field: keyof T) => void;
  validateForm: () => ValidationResult;
  resetForm: (initialData?: T) => void;
  setSubmitting: (submitting: boolean) => void;
  
  // Field-specific helpers
  getFieldError: (field: keyof T) => string | null;
  hasFieldError: (field: keyof T) => boolean;
  isFieldValid: (field: keyof T) => boolean;
  
  // Form submission
  handleSubmit: (onSubmit: (data: T) => Promise<void>) => Promise<void>;

  // Additional handlers for external use
  handleFieldBlur: (field: keyof T) => void;
}

// Form validation hook options
export interface UseFormValidationOptions<T> {
  initialData: T;
  validationRules: Record<keyof T, ValidationRule>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validateOnSubmit?: boolean;
  debounceMs?: number;
}

// Default options
const defaultOptions = {
  validateOnChange: true,
  validateOnBlur: true,
  validateOnSubmit: true,
  debounceMs: 300
};

export function useFormValidation<T extends Record<string, any>>(
  options: UseFormValidationOptions<T>
): UseFormValidationReturn<T> {
  const {
    initialData,
    validationRules,
    validateOnChange,
    validateOnBlur,
    validateOnSubmit,
    debounceMs
  } = { ...defaultOptions, ...options };

  // State
  const [formData, setFormData] = useState<T>(initialData);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Set<keyof T>>(new Set());

  // Memoized validation result
  const isValid = useMemo(() => isFormValid(errors), [errors]);

  // Debounced validation for onChange
  const [debounceTimers, setDebounceTimers] = useState<Record<string, ReturnType<typeof setTimeout>>>({});

  // Set field value and optionally validate
  const setFieldValue = useCallback((field: keyof T, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
    
    // Add field to touched fields
    setTouchedFields(prev => new Set([...prev, field]));

    // Validate on change with debouncing
    if (validateOnChange) {
      // Clear existing timer for this field
      if (debounceTimers[field as string]) {
        clearTimeout(debounceTimers[field as string]);
      }

      // Set new timer
      const timer = setTimeout(() => {
        validateField(field);
      }, debounceMs);

      setDebounceTimers(prev => ({
        ...prev,
        [field as string]: timer
      }));
    }
  }, [validateOnChange, debounceMs, debounceTimers]);

  // Set field error manually
  const setFieldError = useCallback((field: keyof T, message: string) => {
    setErrors(prev => {
      const existingErrorIndex = prev.findIndex(err => err.field === field);
      const newError: ValidationError = {
        field: field as string,
        message,
        type: 'error'
      };

      if (existingErrorIndex >= 0) {
        const newErrors = [...prev];
        newErrors[existingErrorIndex] = newError;
        return newErrors;
      } else {
        return [...prev, newError];
      }
    });
  }, []);

  // Clear field error
  const clearFieldError = useCallback((field: keyof T) => {
    setErrors(prev => prev.filter(err => err.field !== field));
  }, []);

  // Clear all errors
  const clearAllErrors = useCallback(() => {
    setErrors([]);
  }, []);

  // Validate a specific field
  const validateField = useCallback((field: keyof T) => {
    const fieldRules = validationRules[field];
    if (!fieldRules) return;

    const fieldErrors = validateFieldUtil(formData[field], fieldRules, field as string) || [];

    setErrors(prev => {
      // Remove existing errors for this field
      const otherErrors = prev.filter(err => err.field !== field);
      // Add new errors
      return [...otherErrors, ...fieldErrors];
    });
  }, [formData, validationRules]);

  // Validate entire form
  const validateForm = useCallback((): ValidationResult => {
    const result = validateFields(formData, validationRules);
    setErrors(result.errors);
    return result;
  }, [formData, validationRules]);

  // Reset form
  const resetForm = useCallback((newInitialData?: T) => {
    const dataToUse = newInitialData || initialData;
    setFormData(dataToUse);
    setErrors([]);
    setIsDirty(false);
    setTouchedFields(new Set());
    
    // Clear all debounce timers
    Object.values(debounceTimers).forEach(timer => clearTimeout(timer));
    setDebounceTimers({});
  }, [initialData, debounceTimers]);

  // Set submitting state
  const setSubmitting = useCallback((submitting: boolean) => {
    setIsSubmitting(submitting);
  }, []);

  // Get field error
  const getFieldError = useCallback((field: keyof T): string | null => {
    const error = errors.find(err => err.field === field);
    return error ? getErrorMessage(error.message) : null;
  }, [errors]);

  // Check if field has error
  const hasFieldError = useCallback((field: keyof T): boolean => {
    return errors.some(err => err.field === field);
  }, [errors]);

  // Check if field is valid
  const isFieldValid = useCallback((field: keyof T): boolean => {
    return !hasFieldError(field);
  }, [hasFieldError]);

  // Handle form submission
  const handleSubmit = useCallback(async (onSubmit: (data: T) => Promise<void>) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      
      // Validate form before submission
      if (validateOnSubmit) {
        const validationResult = validateForm();
        if (!validationResult.isValid) {
          return; // Don't submit if validation fails
        }
      }

      await onSubmit(formData);
      
      // Reset form after successful submission
      resetForm();
    } catch (error) {
      // Handle submission error
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, isSubmitting, validateOnSubmit, validateForm, resetForm]);

  // Handle field blur for validation
  const handleFieldBlur = useCallback((field: keyof T) => {
    if (validateOnBlur && touchedFields.has(field)) {
      validateField(field);
    }
  }, [validateOnBlur, touchedFields, validateField]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      Object.values(debounceTimers).forEach(timer => clearTimeout(timer));
    };
  }, [debounceTimers]);

  // Reset dirty state when form data matches initial data
  useEffect(() => {
    const isDataUnchanged = JSON.stringify(formData) === JSON.stringify(initialData);
    setIsDirty(!isDataUnchanged);
  }, [formData, initialData]);

  return {
    // Form data and state
    formData,
    errors,
    isValid,
    isDirty,
    isSubmitting,
    
    // Actions
    setFieldValue,
    setFieldError,
    clearFieldError,
    clearAllErrors,
    validateField,
    validateForm,
    resetForm,
    setSubmitting,
    
    // Field-specific helpers
    getFieldError,
    hasFieldError,
    isFieldValid,
    
    // Form submission
    handleSubmit,
    
    // Additional handlers for external use
    handleFieldBlur
  };
}

// Hook for simple field validation (without form state)
export function useFieldValidation<T>(
  value: T,
  rules: ValidationRule,
  fieldName: string
) {
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isValid, setIsValid] = useState(true);

  const validate = useCallback(() => {
    const fieldErrors = validateFieldUtil(value, rules, fieldName);
    setErrors(fieldErrors);
    setIsValid(fieldErrors.length === 0);
    return fieldErrors;
  }, [value, rules, fieldName]);

  const clearErrors = useCallback(() => {
    setErrors([]);
    setIsValid(true);
  }, []);

  // Auto-validate when value changes
  useEffect(() => {
    if (value !== undefined && value !== null && value !== '') {
      validate();
    } else {
      clearErrors();
    }
  }, [value, validate, clearErrors]);

  return {
    errors,
    isValid,
    validate,
    clearErrors,
    errorMessage: errors[0]?.message || null
  };
}

// Hook for form submission with validation
export function useFormSubmission<T>(
  onSubmit: (data: T) => Promise<void>,
  validateData?: (data: T) => ValidationError[]
) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (data: T) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      // Custom validation if provided
      if (validateData) {
        const validationErrors = validateData(data);
        if (validationErrors.length > 0) {
          setSubmitError('Please fix the validation errors before submitting.');
          return;
        }
      }

      await onSubmit(data);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  }, [onSubmit, validateData, isSubmitting]);

  const resetError = useCallback(() => {
    setSubmitError(null);
  }, []);

  return {
    isSubmitting,
    submitError,
    handleSubmit,
    resetError
  };
}
