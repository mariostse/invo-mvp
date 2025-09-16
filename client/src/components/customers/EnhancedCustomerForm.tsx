import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Building2, 
  User, 
  MapPin, 
  Settings, 
  Upload, 
  X,
  Save,
  AlertCircle
} from 'lucide-react';
import { Button, Input, NativeSelect, NativeTextarea, useNotifications } from '../../common/components/ui';
import { CustomerAttributes } from '../../common/types/customer';

interface EnhancedCustomerFormProps {
  customer?: CustomerAttributes;
  onSubmit: (customerData: Partial<CustomerAttributes>) => Promise<void>;
  onCancel: () => void;
  isOpen: boolean;
  title?: string;
}

interface FormData {
  // Company Information
  companyName: string;
  website: string;
  industry: string;
  logo?: File | null;
  
  // Primary Contact
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  
  // Billing Address
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  
  // Additional Settings
  paymentTerms: string;
  taxRate: number;
  currency: string;
  notes: string;
}

const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Retail',
  'Manufacturing',
  'Education',
  'Real Estate',
  'Consulting',
  'Legal',
  'Marketing',
  'Other'
];

const COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'France',
  'Australia',
  'Japan',
  'China',
  'India',
  'Brazil',
  'Other'
];

const PAYMENT_TERMS = [
  'Net 15',
  'Net 30',
  'Net 45',
  'Net 60',
  'Due on Receipt',
  'Custom'
];

const CURRENCIES = [
  'USD - US Dollar',
  'EUR - Euro',
  'GBP - British Pound',
  'CAD - Canadian Dollar',
  'AUD - Australian Dollar',
  'JPY - Japanese Yen',
  'CNY - Chinese Yuan'
];

const EnhancedCustomerForm: React.FC<EnhancedCustomerFormProps> = ({
  customer,
  onSubmit,
  onCancel,
  isOpen,
  title = 'Add New Customer'
}) => {
  const { success, error } = useNotifications();
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    website: '',
    industry: '',
    logo: null,
    firstName: '',
    lastName: '',
    jobTitle: '',
    email: '',
    phone: '',
    streetAddress: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    paymentTerms: 'Net 30',
    taxRate: 0,
    currency: 'USD - US Dollar',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [currentSection, setCurrentSection] = useState<'company' | 'contact' | 'billing' | 'settings'>('company');
  
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();
  const formRef = useRef<HTMLFormElement>(null);

  // Initialize form data when customer prop changes
  useEffect(() => {
    if (customer) {
      setFormData({
        companyName: customer.name || '',
        website: '',
        industry: '',
        logo: null,
        firstName: '',
        lastName: '',
        jobTitle: '',
        email: customer.email || '',
        phone: '',
        streetAddress: customer.address || '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        paymentTerms: customer.paymentTerms || 'Net 30',
        taxRate: 0,
        currency: 'USD - US Dollar',
        notes: ''
      });
    }
  }, [customer]);

  // Auto-save functionality
  const autoSave = useCallback(() => {
    if (hasUnsavedChanges && !isSubmitting) {
      // Save to localStorage as backup
      localStorage.setItem('customer-form-backup', JSON.stringify(formData));
      setHasUnsavedChanges(false);
    }
  }, [formData, hasUnsavedChanges, isSubmitting]);

  // Set up auto-save timer
  useEffect(() => {
    if (hasUnsavedChanges) {
      autoSaveTimeoutRef.current = setTimeout(autoSave, 2000);
    }
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [formData, autoSave, hasUnsavedChanges]);

  // Load backup data on mount
  useEffect(() => {
    const backup = localStorage.getItem('customer-form-backup');
    if (backup && !customer) {
      try {
        const backupData = JSON.parse(backup);
        setFormData(backupData);
        setHasUnsavedChanges(true);
      } catch (err) {
        console.warn('Failed to load form backup:', err);
      }
    }
  }, [customer]);

  // Handle ESC key and overlay click
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleCancel();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Website validation
    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website = 'Website must start with http:// or https://';
    }

    // Phone validation
    if (formData.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/[\s\-\(\)]/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string | number | File | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setHasUnsavedChanges(true);

    // Clear error when user starts typing
    if (errors[field as string]) {
      setErrors(prev => ({
        ...prev,
        [field as string]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      error('Validation Error', 'Please fix the errors below before saving');
      return;
    }

    setIsSubmitting(true);
    try {
      // Convert form data to customer format
      const customerData: Partial<CustomerAttributes> = {
        name: formData.companyName,
        email: formData.email,
        address: [
          formData.streetAddress,
          formData.city,
          formData.state,
          formData.postalCode,
          formData.country
        ].filter(Boolean).join(', '),
        paymentTerms: formData.paymentTerms
      };

      await onSubmit(customerData);
      
      // Clear backup data
      localStorage.removeItem('customer-form-backup');
      setHasUnsavedChanges(false);
      
      success(
        customer ? 'Customer Updated' : 'Customer Created',
        `${formData.companyName} has been ${customer ? 'updated' : 'created'} successfully`
      );
    } catch (err) {
      error(
        'Save Failed',
        err instanceof Error ? err.message : 'Failed to save customer'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        'You have unsaved changes. Are you sure you want to cancel?'
      );
      if (!confirmed) return;
    }
    
    // Clear backup data
    localStorage.removeItem('customer-form-backup');
    setHasUnsavedChanges(false);
    onCancel();
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        error('Invalid File Type', 'Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        error('File Too Large', 'Please select an image smaller than 5MB');
        return;
      }
      
      handleInputChange('logo', file);
    }
  };

  const sections = [
    { id: 'company', label: 'Company', icon: Building2 },
    { id: 'contact', label: 'Contact', icon: User },
    { id: 'billing', label: 'Billing', icon: MapPin },
    { id: 'settings', label: 'Settings', icon: Settings }
  ] as const;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Modal Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleCancel}
      />
      
      {/* Modal Content */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Building2 className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                {title}
              </h2>
              {hasUnsavedChanges && (
                <div className="flex items-center space-x-1 text-sm text-amber-600">
                  <AlertCircle className="h-4 w-4" />
                  <span>Unsaved changes</span>
                </div>
              )}
            </div>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {sections.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setCurrentSection(id)}
                  className={`
                    flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                    ${currentSection === id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Form Content */}
          <form ref={formRef} onSubmit={handleSubmit} className="overflow-y-auto max-h-[60vh]">
            <div className="p-6">
              {/* Company Information */}
              {currentSection === 'company' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Company Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Name *
                      </label>
                      <Input
                        value={formData.companyName}
                        onChange={(e: any) => handleInputChange('companyName', e.target.value)}
                        placeholder="Enter company name"
                        error={errors.companyName}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Website URL
                      </label>
                      <Input
                        value={formData.website}
                        onChange={(e: any) => handleInputChange('website', e.target.value)}
                        placeholder="https://example.com"
                        error={errors.website}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Industry/Business Type
                      </label>
                      <NativeSelect
                        value={formData.industry}
                        onChange={(e: any) => handleInputChange('industry', e.target.value)}
                      >
                        <option value="">Select industry</option>
                        {INDUSTRIES.map(industry => (
                          <option key={industry} value={industry}>
                            {industry}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Logo (Optional)
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                          id="logo-upload"
                        />
                        <label
                          htmlFor="logo-upload"
                          className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <Upload className="h-4 w-4" />
                          <span>Upload Logo</span>
                        </label>
                        {formData.logo && (
                          <span className="text-sm text-gray-600">
                            {formData.logo.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Primary Contact */}
              {currentSection === 'contact' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Primary Contact</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name *
                      </label>
                      <Input
                        value={formData.firstName}
                        onChange={(e: any) => handleInputChange('firstName', e.target.value)}
                        placeholder="Enter first name"
                        error={errors.firstName}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name *
                      </label>
                      <Input
                        value={formData.lastName}
                        onChange={(e: any) => handleInputChange('lastName', e.target.value)}
                        placeholder="Enter last name"
                        error={errors.lastName}
                        required
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Job Title/Position
                      </label>
                      <Input
                        value={formData.jobTitle}
                        onChange={(e: any) => handleInputChange('jobTitle', e.target.value)}
                        placeholder="e.g., CEO, Manager, Director"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Direct Email *
                      </label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e: any) => handleInputChange('email', e.target.value)}
                        placeholder="contact@company.com"
                        error={errors.email}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Direct Phone Number
                      </label>
                      <Input
                        value={formData.phone}
                        onChange={(e: any) => handleInputChange('phone', e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        error={errors.phone}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Billing Address */}
              {currentSection === 'billing' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Billing Address</h3>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Street Address
                      </label>
                      <Input
                        value={formData.streetAddress}
                        onChange={(e: any) => handleInputChange('streetAddress', e.target.value)}
                        placeholder="123 Main Street"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          City
                        </label>
                        <Input
                          value={formData.city}
                          onChange={(e: any) => handleInputChange('city', e.target.value)}
                          placeholder="New York"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          State/Province
                        </label>
                        <Input
                          value={formData.state}
                          onChange={(e: any) => handleInputChange('state', e.target.value)}
                          placeholder="NY"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Postal/ZIP Code
                        </label>
                        <Input
                          value={formData.postalCode}
                          onChange={(e: any) => handleInputChange('postalCode', e.target.value)}
                          placeholder="10001"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Country
                        </label>
                        <NativeSelect
                          value={formData.country}
                          onChange={(e: any) => handleInputChange('country', e.target.value)}
                        >
                          {COUNTRIES.map(country => (
                            <option key={country} value={country}>
                              {country}
                            </option>
                          ))}
                        </NativeSelect>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Settings */}
              {currentSection === 'settings' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Additional Settings</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Default Payment Terms
                      </label>
                      <NativeSelect
                        value={formData.paymentTerms}
                        onChange={(e: any) => handleInputChange('paymentTerms', e.target.value)}
                      >
                        {PAYMENT_TERMS.map(term => (
                          <option key={term} value={term}>
                            {term}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tax Rate Percentage
                      </label>
                      <Input
                        type="number"
                        value={formData.taxRate}
                        onChange={(e: any) => handleInputChange('taxRate', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        min="0"
                        max="100"
                        step="0.01"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Currency
                      </label>
                      <NativeSelect
                        value={formData.currency}
                        onChange={(e: any) => handleInputChange('currency', e.target.value)}
                      >
                        {CURRENCIES.map(currency => (
                          <option key={currency} value={currency}>
                            {currency}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Internal Notes/Comments
                      </label>
                      <NativeTextarea
                        value={formData.notes}
                        onChange={(e: any) => handleInputChange('notes', e.target.value)}
                        placeholder="Add any internal notes about this customer..."
                        rows={4}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-4">
                {sections.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCurrentSection(id)}
                    className={`
                      px-3 py-1 rounded-full text-sm font-medium transition-colors
                      ${currentSection === id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-500 hover:text-gray-700'
                      }
                    `}
                  >
                    {label}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {isSubmitting ? 'Saving...' : customer ? 'Update Customer' : 'Create Customer'}
                  </span>
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EnhancedCustomerForm;
