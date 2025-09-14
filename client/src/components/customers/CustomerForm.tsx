import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  User, 
  Building2, 
  MapPin, 
  CreditCard, 
  Globe, 
  Phone, 
  Mail, 
  FileText,
  Copy,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { CustomerAttributes, CustomerCreationAttributes, CustomerFormData } from '../../types/customer';

interface CustomerFormProps {
  customer?: CustomerAttributes;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (customerData: CustomerFormData) => Promise<void>;
  mode: 'create' | 'edit';
  loading?: boolean;
}



interface FormStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface ValidationErrors {
  [key: string]: string;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  customer,
  isOpen,
  onClose,
  onSubmit,
  mode
}) => {
  // Form state
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<CustomerFormData>({
    userId: 1, // Default user ID, should come from auth context
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    website: '',
    taxNumber: '',
    billingAddressLine1: '',
    billingAddressLine2: '',
    billingCity: '',
    billingState: '',
    billingPostalCode: '',
    billingCountry: '',
    paymentTerms: 30,
    creditLimit: 0,
    currency: 'USD',
    notes: '',
    status: 'active'
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [copyBillingToShipping, setCopyBillingToShipping] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Form steps configuration
  const formSteps: FormStep[] = [
    {
      id: 'basic',
      title: 'Basic Information',
      description: 'Contact and company details',
      icon: <User className="h-5 w-5" />
    },
    {
      id: 'addresses',
      title: 'Addresses',
      description: 'Billing and shipping addresses',
      icon: <MapPin className="h-5 w-5" />
    },
    {
      id: 'business',
      title: 'Business Details',
      description: 'Payment terms and business settings',
      icon: <Building2 className="h-5 w-5" />
    }
  ];

  // Initialize form data when editing
  useEffect(() => {
    if (customer && mode === 'edit') {
      // Parse the address field back into separate components
      const parseAddress = (address: string) => {
        if (!address) {
          return {
            billingAddressLine1: '',
            billingAddressLine2: '',
            billingCity: '',
            billingState: '',
            billingPostalCode: '',
            billingCountry: ''
          };
        }

        const lines = address.split('\n').filter(line => line.trim());
        const result = {
          billingAddressLine1: '',
          billingAddressLine2: '',
          billingCity: '',
          billingState: '',
          billingPostalCode: '',
          billingCountry: ''
        };

        if (lines.length >= 1) {
          result.billingAddressLine1 = lines[0];
        }
        if (lines.length >= 2) {
          result.billingAddressLine2 = lines[1];
        }
        if (lines.length >= 3) {
          // Try to parse "City, State, PostalCode" format
          const cityStatePostal = lines[2];
          const parts = cityStatePostal.split(',').map(part => part.trim());
          if (parts.length >= 1) result.billingCity = parts[0];
          if (parts.length >= 2) result.billingState = parts[1];
          if (parts.length >= 3) result.billingPostalCode = parts[2];
        }
        if (lines.length >= 4) {
          result.billingCountry = lines[3];
        }

        return result;
      };

      const addressData = parseAddress(customer.address || '');
      
      setFormData({
        userId: 1,
        companyName: customer.name || '',
        contactPerson: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        website: customer.website || '',
        taxNumber: customer.taxNumber || '',
        ...addressData,
        paymentTerms: customer.paymentTerms ? parseInt(customer.paymentTerms.replace('Net ', '')) : 30,
        creditLimit: 0, // Not stored in current model
        currency: 'USD', // Default
        notes: customer.notes || '',
        status: 'active' // Default
      });
    }
  }, [customer, mode]);

  // Form persistence on page refresh
  useEffect(() => {
    const savedFormData = localStorage.getItem('customerFormData');
    if (savedFormData && !customer) {
      try {
        const parsed = JSON.parse(savedFormData);
        console.log('Loading saved form data:', parsed); // Debug logging
        setFormData(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Error parsing saved form data:', error);
        localStorage.removeItem('customerFormData');
      }
    }
  }, [customer]);

  // Save form data to localStorage
  useEffect(() => {
    if (isOpen && !customer) {
      localStorage.setItem('customerFormData', JSON.stringify(formData));
    }
  }, [formData, isOpen, customer]);

  // Clear saved form data when closing
  useEffect(() => {
    if (!isOpen && !customer) {
      localStorage.removeItem('customerFormData');
    }
  }, [isOpen, customer]);

  // Handle form field changes
  const handleInputChange = (field: keyof CustomerFormData, value: string | number) => {
    console.log(`Field changed: ${field} = ${value}`); // Debug logging
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle address copy toggle
  const handleCopyBillingToShipping = () => {
    if (copyBillingToShipping) {
      // No shipping address to copy since we're using single address field
    }
  };

  // Real-time validation
  const validateField = (field: keyof CustomerFormData, value: any): string => {
    switch (field) {
      case 'contactPerson':
        if (!value || value.trim().length < 2) {
          return 'Contact person name must be at least 2 characters';
        }
        break;
      case 'email':
        if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Please enter a valid email address';
        }
        break;
      case 'phone':
        if (value && !/^[\+]?[1-9][\d]{0,15}$/.test(value.replace(/\s/g, ''))) {
          return 'Please enter a valid phone number';
        }
        break;
      case 'website':
        if (value && !/^https?:\/\/.+/.test(value)) {
          return 'Please enter a valid website URL (include http:// or https://)';
        }
        break;
      case 'paymentTerms':
        if (value < 0 || value > 365) {
          return 'Payment terms must be between 0 and 365 days';
        }
        break;
      case 'creditLimit':
        if (value < 0) {
          return 'Credit limit cannot be negative';
        }
        break;
    }
    return '';
  };

  // Validate current step
  const validateCurrentStep = (): boolean => {
    const newErrors: ValidationErrors = {};
    
    switch (currentStep) {
      case 0: // Basic Info
        // Validate that either companyName or contactPerson is filled (for backend 'name' field)
        if (!formData.companyName?.trim() && !formData.contactPerson?.trim()) {
          newErrors.companyName = 'Either company name or contact person is required';
          newErrors.contactPerson = 'Either company name or contact person is required';
        }
        
        // Validate email (required)
        const emailError = validateField('email', formData.email);
        if (emailError) newErrors.email = emailError;
        
        // Validate optional fields if they have values
        if (formData.phone) {
          const error = validateField('phone', formData.phone);
          if (error) newErrors.phone = error;
        }
        if (formData.website) {
          const error = validateField('website', formData.website);
          if (error) newErrors.website = error;
        }
        break;
      case 1: // Addresses
        if (!formData.billingAddressLine1 || !formData.billingCity || !formData.billingCountry) {
          newErrors.billingAddressLine1 = 'Billing address is required';
        }
        break;
      case 2: // Business Details
        const paymentTermsError = validateField('paymentTerms', formData.paymentTerms);
        if (paymentTermsError) newErrors.paymentTerms = paymentTermsError;
        
        if (formData.creditLimit) {
          const creditLimitError = validateField('creditLimit', formData.creditLimit);
          if (creditLimitError) newErrors.creditLimit = creditLimitError;
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Navigation handlers
  const nextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, formSteps.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 FORM SUBMIT CALLED!'); // This should always show
    console.log('=== FORM SUBMISSION DEBUG ===');
    console.log('Current step:', currentStep);
    console.log('Form data before validation:', formData);
    console.log('Name will be built from:', {
      companyName: formData.companyName,
      contactPerson: formData.contactPerson,
      result: (formData.companyName || formData.contactPerson || '').trim()
    });
    console.log('Email:', formData.email);
    
    // For final submission, validate ALL steps, not just current step
    const validateAllSteps = (): boolean => {
      const allErrors: ValidationErrors = {};
      
      // Validate Step 0: Basic Info
      if (!formData.companyName?.trim() && !formData.contactPerson?.trim()) {
        allErrors.companyName = 'Either company name or contact person is required';
        allErrors.contactPerson = 'Either company name or contact person is required';
      }
      
      const emailError = validateField('email', formData.email);
      if (emailError) allErrors.email = emailError;
      
      if (formData.phone) {
        const phoneError = validateField('phone', formData.phone);
        if (phoneError) allErrors.phone = phoneError;
      }
      
      if (formData.website) {
        const websiteError = validateField('website', formData.website);
        if (websiteError) allErrors.website = websiteError;
      }
      
      // Validate Step 1: Addresses
      if (!formData.billingAddressLine1 || !formData.billingCity || !formData.billingCountry) {
        allErrors.billingAddressLine1 = 'Billing address is required';
      }
      
      // Validate Step 2: Business Details
      const paymentTermsError = validateField('paymentTerms', formData.paymentTerms);
      if (paymentTermsError) allErrors.paymentTerms = paymentTermsError;
      
      if (formData.creditLimit) {
        const creditLimitError = validateField('creditLimit', formData.creditLimit);
        if (creditLimitError) allErrors.creditLimit = creditLimitError;
      }
      
      setErrors(allErrors);
      return Object.keys(allErrors).length === 0;
    };
    
    if (!validateAllSteps()) {
      console.log('Validation failed, errors:', errors);
      return;
    }
    
    setLoading(true);
    try {
      console.log('Submitting form data:', formData);
      await onSubmit(formData);
      setShowSuccess(true);
      
      // Clear form and close after success
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
        setFormData({
          userId: 1,
          companyName: '',
          contactPerson: '',
          email: '',
          phone: '',
          website: '',
          taxNumber: '',
          billingAddressLine1: '',
          billingAddressLine2: '',
          billingCity: '',
          billingState: '',
          billingPostalCode: '',
          billingCountry: '',

          paymentTerms: 30,
          creditLimit: 0,
          currency: 'USD',
          notes: '',
          status: 'active'
        });
        setCurrentStep(0);
        setErrors({});
        localStorage.removeItem('customerFormData');
      }, 2000);
    } catch (error) {
      console.error('Form submission error:', error);
      const message = (error instanceof Error)
        ? error.message
        : (typeof error === 'string' ? error : 'Failed to save customer. Please try again.');
      setErrors({ submit: String(message) });
    } finally {
      setLoading(false);
    }
  };

  // Close modal
  const handleClose = () => {
    if (!loading) {
      onClose();
      if (!customer) {
        setFormData({
          userId: 1,
          companyName: '',
          contactPerson: '',
          email: '',
          phone: '',
          website: '',
          taxNumber: '',
          billingAddressLine1: '',
          billingAddressLine2: '',
          billingCity: '',
          billingState: '',
          billingPostalCode: '',
          billingCountry: '',

          paymentTerms: 30,
          creditLimit: 0,
          currency: 'USD',
          notes: '',
          status: 'active'
        });
        setCurrentStep(0);
        setErrors({});
        localStorage.removeItem('customerFormData');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="absolute top-0 right-0 h-full w-full max-w-xl bg-card border-l border-border shadow-2xl pointer-events-auto flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-secondary rounded-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">
                {mode === 'create' ? 'Add New Customer' : 'Edit Customer'}
              </h2>
              <p className="text-gray-400 text-sm">
                {formSteps[currentStep].description}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-bg-hover rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 bg-secondary border-b border-border">
          <div className="flex items-center justify-between">
            {formSteps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                  index <= currentStep 
                    ? 'border-primary bg-primary text-primary-foreground' 
                    : 'border-border text-muted-foreground'
                }`}>
                  {index < currentStep ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    step.icon
                  )}
                </div>
                <div className="ml-3">
                  <div className={`text-sm font-medium ${
                    index <= currentStep ? 'text-white' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </div>
                </div>
                {index < formSteps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    index < currentStep ? 'bg-primary' : 'bg-border'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step 1: Basic Information */}
              {currentStep === 0 && (
                <div className="space-y-6">
                  {/* Single-column layout for faster completion (see article) */}
                  <div className="grid grid-cols-1 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange('companyName', e.target.value)}
                        className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                        placeholder="Enter company name (optional)"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        value={formData.contactPerson}
                        onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.contactPerson ? 'border-destructive' : ''
                        }`}
                        placeholder="Enter contact person name"
                        required
                      />
                      {errors.contactPerson && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.contactPerson}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.email ? 'border-destructive' : ''
                        }`}
                        placeholder="Enter email address"
                        required
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.email}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.phone ? 'border-destructive' : ''
                        }`}
                        placeholder="Enter phone number"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.phone}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Website
                      </label>
                      <input
                        type="url"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.website ? 'border-destructive' : ''
                        }`}
                        placeholder="https://example.com"
                      />
                      {errors.website && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.website}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Tax Number
                      </label>
                      <input
                        type="text"
                        value={formData.taxNumber}
                        onChange={(e) => handleInputChange('taxNumber', e.target.value)}
                        className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                        placeholder="Enter tax number"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Addresses */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  {/* Billing Address */}
                  <div>
                    <h3 className="text-lg font-medium text-white mb-4 flex items-center">
                      <MapPin className="h-5 w-5 mr-2 text-blue-400" />
                      Billing Address
                    </h3>
                    {/* Single-column fields with clear grouping */}
                    <div className="grid grid-cols-1 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Address Line 1 *
                        </label>
                        <input
                          type="text"
                          value={formData.billingAddressLine1}
                          onChange={(e) => handleInputChange('billingAddressLine1', e.target.value)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.billingAddressLine1 ? 'border-destructive' : ''
                        }`}
                          placeholder="Enter street address"
                          required
                        />
                        {errors.billingAddressLine1 && (
                          <p className="mt-1 text-sm text-red-400 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.billingAddressLine1}
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Address Line 2
                        </label>
                        <input
                          type="text"
                          value={formData.billingAddressLine2}
                          onChange={(e) => handleInputChange('billingAddressLine2', e.target.value)}
                          className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                          placeholder="Apartment, suite, etc. (optional)"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          value={formData.billingCity}
                          onChange={(e) => handleInputChange('billingCity', e.target.value)}
                          className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                          placeholder="Enter city"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          State/Province
                        </label>
                        <input
                          type="text"
                          value={formData.billingState}
                          onChange={(e) => handleInputChange('billingState', e.target.value)}
                          className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                          placeholder="Enter state"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={formData.billingPostalCode}
                          onChange={(e) => handleInputChange('billingPostalCode', e.target.value)}
                          className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                          placeholder="Enter postal code"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Country *
                        </label>
                        <select
                          value={formData.billingCountry}
                          onChange={(e) => handleInputChange('billingCountry', e.target.value)}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-[#96ff01] focus:border-transparent"
                          required
                        >
                          <option value="">Select country</option>
                          <option value="US">United States</option>
                          <option value="CA">Canada</option>
                          <option value="GB">United Kingdom</option>
                          <option value="DE">Germany</option>
                          <option value="FR">France</option>
                          <option value="AU">Australia</option>
                          <option value="JP">Japan</option>
                          <option value="CN">China</option>
                          <option value="IN">India</option>
                          <option value="BR">Brazil</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Copy Billing to Shipping Toggle */}
                  <div className="flex items-center justify-between p-4 bg-secondary rounded-lg border border-border">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="copyBilling"
                        checked={copyBillingToShipping}
                        onChange={(e) => setCopyBillingToShipping(e.target.checked)}
                        className="h-4 w-4 text-lime-500 focus:ring-[#96ff01] border-gray-300 rounded"
                      />
                      <label htmlFor="copyBilling" className="text-sm font-medium text-gray-300">
                        Copy billing address to shipping address
                      </label>
                    </div>
                    {copyBillingToShipping && (
                      <button
                        type="button"
                        onClick={handleCopyBillingToShipping}
                        className="flex items-center space-x-2 px-3 py-1 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                        <span>Copy Now</span>
                      </button>
                    )}
                  </div>


                </div>
              )}

              {/* Step 3: Business Details */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Payment Terms (days) *
                      </label>
                      <input
                        type="number"
                        value={formData.paymentTerms}
                        onChange={(e) => handleInputChange('paymentTerms', parseInt(e.target.value) || 0)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.paymentTerms ? 'border-destructive' : ''
                        }`}
                        placeholder="30"
                        min="0"
                        max="365"
                        required
                      />
                      {errors.paymentTerms && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.paymentTerms}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Credit Limit
                      </label>
                      <input
                        type="number"
                        value={formData.creditLimit}
                        onChange={(e) => handleInputChange('creditLimit', parseFloat(e.target.value) || 0)}
                        className={`form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150 ${
                          errors.creditLimit ? 'border-destructive' : ''
                        }`}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                      />
                      {errors.creditLimit && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.creditLimit}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Currency *
                      </label>
                      <select
                        value={formData.currency}
                        onChange={(e) => handleInputChange('currency', e.target.value)}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-[#96ff01] focus:border-transparent"
                        required
                      >
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                        <option value="CAD">CAD - Canadian Dollar</option>
                        <option value="AUD">AUD - Australian Dollar</option>
                        <option value="JPY">JPY - Japanese Yen</option>
                        <option value="CHF">CHF - Swiss Franc</option>
                        <option value="CNY">CNY - Chinese Yuan</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Status *
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-[#96ff01] focus:border-transparent"
                        required
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={4}
                        className="form-field form-field-dark border-transparent hover:border-white hover:shadow-[0_0_8px_rgba(150,255,1,0.4)] transition-all duration-150"
                      placeholder="Enter any additional notes about this customer..."
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Submit Error */}
          {errors.submit && (
            <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
              <p className="text-red-400 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                {errors.submit}
              </p>
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 border-t border-gray-700 bg-gray-700">
          <div className="flex items-center space-x-3">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={prevStep}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            {currentStep < formSteps.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{mode === 'create' ? 'Create Customer' : 'Update Customer'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3"
          >
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">
              {mode === 'create' ? 'Customer created successfully!' : 'Customer updated successfully!'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomerForm;
