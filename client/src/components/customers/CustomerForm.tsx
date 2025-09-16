import React, { useState, useEffect } from 'react';
import { Button, Input, NativeSelect, NativeTextarea } from '../../common/components/ui';
import { CustomerAttributes } from '../../common/types/customer';

interface CustomerFormProps {
  customer?: CustomerAttributes;
  onSubmit: (customerData: Partial<CustomerAttributes>) => void;
  onCancel: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  customer,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState<Partial<CustomerAttributes>>({
    name: '',
    email: '',
    address: '',
    paymentTerms: 'Net 30'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when customer prop changes
  useEffect(() => {
    if (customer) {
      setFormData({
        ...customer,
        // Ensure all fields have default values
        name: customer.name || '',
        email: customer.email || '',
        address: customer.address || '',
        paymentTerms: customer.paymentTerms || 'Net 30'
      });
    }
  }, [customer]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CustomerAttributes, value: string | number) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field as string]) {
      setErrors((prev: any) => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <Input
              value={formData.name || ''}
              onChange={(e: any) => handleInputChange('name', e.target.value)}
              placeholder="Enter customer or company name"
              error={errors.name}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <Input
              type="email"
              value={formData.email || ''}
              onChange={(e: any) => handleInputChange('email', e.target.value)}
              placeholder="Enter email address"
              error={errors.email}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address
          </label>
          <NativeTextarea
            value={formData.address || ''}
            onChange={(e: any) => handleInputChange('address', e.target.value)}
            placeholder="Enter customer address"
            rows={3}
            error={errors.address}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Terms
          </label>
          <Input
            value={formData.paymentTerms || 'Net 30'}
            onChange={(e: any) => handleInputChange('paymentTerms', e.target.value)}
            placeholder="Net 30"
            error={errors.paymentTerms}
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : customer ? 'Update Customer' : 'Create Customer'}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;
