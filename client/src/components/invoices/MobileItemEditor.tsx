import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Save, 
  Trash2,
  Calculator,
  DollarSign
} from 'lucide-react';
import { Button, Input, MoneyInput } from '../index';
import { InvoiceItemAttributes } from '../../types/invoice';

interface MobileItemEditorProps {
  item: InvoiceItemAttributes | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updates: Partial<InvoiceItemAttributes>) => void;
  onDelete?: () => void;
  currency: string;
}

export const MobileItemEditor: React.FC<MobileItemEditorProps> = ({
  item,
  isOpen,
  onClose,
  onSave,
  onDelete,
  currency
}) => {
  const [formData, setFormData] = useState<Partial<InvoiceItemAttributes>>({});
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize form data when item changes
  useEffect(() => {
    if (item) {
      setFormData({
        description: item.description || '',
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice || 0,
        discountPercentage: item.discountPercentage || 0,
        taxPercentage: item.taxPercentage || 0,
        notes: item.notes || ''
      });
      setHasChanges(false);
    }
  }, [item]);

  // Calculate line total
  const calculateTotal = () => {
    const quantity = formData.quantity || 0;
    const unitPrice = formData.unitPrice || 0;
    const discountPercentage = formData.discountPercentage || 0;
    const taxPercentage = formData.taxPercentage || 0;

    const lineSubtotal = quantity * unitPrice;
    const discountAmount = (lineSubtotal * discountPercentage) / 100;
    const taxableAmount = lineSubtotal - discountAmount;
    const taxAmount = (taxableAmount * taxPercentage) / 100;
    const lineTotal = lineSubtotal - discountAmount + taxAmount;

    return {
      lineSubtotal,
      discountAmount,
      taxAmount,
      lineTotal
    };
  };

  const totals = calculateTotal();

  // Handle form changes
  const handleChange = (field: keyof InvoiceItemAttributes, value: any) => {
    setFormData((prev: Partial<InvoiceItemAttributes>) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  // Handle save
  const handleSave = () => {
    onSave(formData);
    setHasChanges(false);
    onClose();
  };

  // Handle delete
  const handleDelete = () => {
    if (onDelete) {
      onDelete();
      onClose();
    }
  };

  if (!item) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <Calculator className="h-5 w-5 text-lime-500" />
                <h2 className="text-lg font-semibold text-gray-900">Edit Item</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <Input
                  value={formData.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Item description..."
                  className="w-full"
                />
              </div>

              {/* Quantity and Unit Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.quantity || 1}
                    onChange={(e) => handleChange('quantity', parseFloat(e.target.value) || 0)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Price
                  </label>
                  <MoneyInput
                    currency={currency}
                    value={formData.unitPrice || 0}
                    onChange={(value) => handleChange('unitPrice', value)}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Discount and Tax */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Discount %
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.discountPercentage || 0}
                    onChange={(e) => handleChange('discountPercentage', parseFloat(e.target.value) || 0)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tax %
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.taxPercentage || 0}
                    onChange={(e) => handleChange('taxPercentage', parseFloat(e.target.value) || 0)}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes || ''}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Additional notes..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
                  rows={3}
                />
              </div>

              {/* Totals Display */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h3 className="font-medium text-gray-900 flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-500" />
                  <span>Line Totals</span>
                </h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">{currency} {totals.lineSubtotal.toFixed(2)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Discount:</span>
                      <span>-{currency} {totals.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {totals.taxAmount > 0 && (
                    <div className="flex justify-between text-blue-600">
                      <span>Tax:</span>
                      <span>+{currency} {totals.taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-semibold text-green-600 border-t border-gray-200 pt-2">
                    <span>Total:</span>
                    <span>{currency} {totals.lineTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex space-x-3">
                {onDelete && (
                  <Button
                    variant="outline"
                    onClick={handleDelete}
                    className="flex-1 flex items-center justify-center space-x-2 text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </Button>
                )}
                <Button
                  variant="primary"
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className="flex-1 flex items-center justify-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
