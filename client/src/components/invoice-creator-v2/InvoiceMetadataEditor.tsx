import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Hash, AlertCircle } from 'lucide-react';
import { Invoice } from '../../types/invoice';
import { InlineEditableField } from './InlineEditableField';

interface InvoiceMetadataEditorProps {
  invoice: Invoice;
  onUpdate: (updates: Partial<Invoice>) => void;
  validationErrors: Record<string, string>;
}

export const InvoiceMetadataEditor: React.FC<InvoiceMetadataEditorProps> = ({
  invoice,
  onUpdate,
  validationErrors
}) => {
  const formatDateForInput = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const handleDateChange = (field: 'issueDate' | 'dueDate', value: string | number) => {
    const date = new Date(value.toString());
    onUpdate({ [field]: date });
  };

  const validateInvoiceNumber = (value: string | number): string | null => {
    const str = value.toString().trim();
    if (!str) return 'Invoice number is required';
    if (str.length < 3) return 'Invoice number must be at least 3 characters';
    return null;
  };

  const validateDate = (value: string | number): string | null => {
    const date = new Date(value.toString());
    if (isNaN(date.getTime())) return 'Please enter a valid date';
    return null;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-neutral-700 text-neutral-300';
      case 'sent': return 'bg-blue-700 text-blue-200';
      case 'paid': return 'bg-green-700 text-green-200';
      case 'overdue': return 'bg-red-700 text-red-200';
      default: return 'bg-neutral-700 text-neutral-300';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-neutral-900/50 border border-neutral-800 rounded-lg p-6"
    >
      <div className="flex items-center space-x-3 mb-6">
        <Hash className="w-5 h-5 text-[#96ff01]" />
        <h3 className="text-lg font-semibold text-white">Invoice Details</h3>
        {Object.keys(validationErrors).some(key => ['invoiceNumber', 'issueDate', 'dueDate'].includes(key)) && (
          <AlertCircle className="w-4 h-4 text-red-400" />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Invoice Number */}
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-3">
            Invoice Number
          </label>
          <InlineEditableField
            value={invoice.invoiceNumber}
            onSave={(value) => onUpdate({ invoiceNumber: value.toString() })}
            placeholder="Enter invoice number..."
            validation={validateInvoiceNumber}
            className="w-full"
            displayClassName="font-mono text-lg font-semibold"
          />
          {validationErrors.invoiceNumber && (
            <div className="text-red-400 text-xs mt-1">{validationErrors.invoiceNumber}</div>
          )}
        </div>

        {/* Issue Date */}
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-3">
            Issue Date
          </label>
          <InlineEditableField
            value={formatDateForInput(invoice.issueDate)}
            onSave={(value) => handleDateChange('issueDate', value)}
            type="date"
            validation={validateDate}
            className="w-full"
            formatDisplay={(value) => new Date(value.toString()).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          />
          {validationErrors.issueDate && (
            <div className="text-red-400 text-xs mt-1">{validationErrors.issueDate}</div>
          )}
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-3">
            Due Date
          </label>
          <InlineEditableField
            value={formatDateForInput(invoice.dueDate)}
            onSave={(value) => handleDateChange('dueDate', value)}
            type="date"
            validation={validateDate}
            className="w-full"
            formatDisplay={(value) => new Date(value.toString()).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          />
          {validationErrors.dueDate && (
            <div className="text-red-400 text-xs mt-1">{validationErrors.dueDate}</div>
          )}
        </div>
      </div>

      {/* Status and Additional Info */}
      <div className="mt-6 pt-6 border-t border-neutral-800">
        <div className="flex items-center justify-between">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Status
            </label>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(invoice.status)}`}>
              {invoice.status}
            </span>
          </div>
          
          <div className="text-right">
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Currency
            </label>
            <div className="text-white font-semibold">
              {invoice.currency}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
