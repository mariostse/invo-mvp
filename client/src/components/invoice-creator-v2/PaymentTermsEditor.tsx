import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  CreditCard, 
  FileText,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Invoice, PAYMENT_TERMS } from '../../types/invoice';
import { Select, Button } from '../index';
import { InlineEditableField } from './InlineEditableField';

interface PaymentTermsEditorProps {
  invoice: Invoice;
  onUpdate: (updates: Partial<Invoice>) => void;
}

export const PaymentTermsEditor: React.FC<PaymentTermsEditorProps> = ({
  invoice,
  onUpdate
}) => {
  const [showNotes, setShowNotes] = useState(!!invoice.notes);
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(!!invoice.paymentInstructions);

  const handlePaymentTermsChange = (value: string | number | readonly string[] | (string | number)[]) => {
    const stringValue = Array.isArray(value) ? value[0]?.toString() || '30' : value.toString();
    const terms = parseInt(stringValue);
    const dueDate = new Date(invoice.issueDate);
    dueDate.setDate(dueDate.getDate() + terms);
    
    onUpdate({ 
      paymentTerms: terms,
      dueDate 
    });
  };

  const validateNotes = (value: string | number): string | null => {
    const str = value.toString();
    if (str.length > 1000) return 'Notes cannot exceed 1000 characters';
    return null;
  };

  const validatePaymentInstructions = (value: string | number): string | null => {
    const str = value.toString();
    if (str.length > 500) return 'Payment instructions cannot exceed 500 characters';
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Payment Terms */}
      <div>
        <label className="block text-sm font-medium text-neutral-300 mb-3">
          <Calendar className="w-4 h-4 inline mr-2" />
          Payment Terms
        </label>
        <Select
          value={invoice.paymentTerms.toString()}
          onChange={handlePaymentTermsChange}
          className="bg-neutral-900 border-neutral-700 text-white focus:border-[#96ff01] focus:ring-[#96ff01]"
          options={PAYMENT_TERMS.map(term => ({
            value: term.value.toString(),
            label: term.label
          }))}
        />
        <p className="text-xs text-neutral-500 mt-2">
          Due date: {invoice.dueDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </div>

      {/* Notes Section */}
      <div className="border border-neutral-700 rounded-lg overflow-hidden">
        <div 
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-neutral-800/50 transition-colors"
          onClick={() => setShowNotes(!showNotes)}
        >
          <div className="flex items-center space-x-3">
            <FileText className="w-4 h-4 text-[#96ff01]" />
            <span className="text-sm font-medium text-neutral-300">Notes</span>
            {invoice.notes && (
              <span className="text-xs bg-[#96ff01] text-black px-2 py-1 rounded-full">
                Added
              </span>
            )}
          </div>
          {showNotes ? (
            <ChevronUp className="w-4 h-4 text-neutral-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-400" />
          )}
        </div>
        
        <AnimatePresence>
          {showNotes && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-neutral-700 p-4"
            >
              <InlineEditableField
                value={invoice.notes || ''}
                onSave={(value) => onUpdate({ notes: value.toString() })}
                placeholder="Add any additional notes or comments for your client..."
                multiline
                rows={4}
                validation={validateNotes}
                className="w-full"
              />
              <p className="text-xs text-neutral-500 mt-2">
                These notes will appear on the invoice for your client to see
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Payment Instructions Section */}
      <div className="border border-neutral-700 rounded-lg overflow-hidden">
        <div 
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-neutral-800/50 transition-colors"
          onClick={() => setShowPaymentInstructions(!showPaymentInstructions)}
        >
          <div className="flex items-center space-x-3">
            <CreditCard className="w-4 h-4 text-[#96ff01]" />
            <span className="text-sm font-medium text-neutral-300">Payment Instructions</span>
            {invoice.paymentInstructions && (
              <span className="text-xs bg-[#96ff01] text-black px-2 py-1 rounded-full">
                Added
              </span>
            )}
          </div>
          {showPaymentInstructions ? (
            <ChevronUp className="w-4 h-4 text-neutral-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-400" />
          )}
        </div>
        
        <AnimatePresence>
          {showPaymentInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-neutral-700 p-4"
            >
              <InlineEditableField
                value={invoice.paymentInstructions || ''}
                onSave={(value) => onUpdate({ paymentInstructions: value.toString() })}
                placeholder="Add payment instructions (bank details, payment methods, etc.)..."
                multiline
                rows={4}
                validation={validatePaymentInstructions}
                className="w-full"
              />
              <p className="text-xs text-neutral-500 mt-2">
                Include bank details, preferred payment methods, or any special payment instructions
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Add Buttons */}
      <div className="flex items-center justify-center space-x-4">
        {!showNotes && !invoice.notes && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNotes(true)}
            className="text-neutral-400 border-neutral-700 hover:text-[#96ff01] hover:border-[#96ff01]"
          >
            <FileText className="w-4 h-4 mr-2" />
            Add Notes
          </Button>
        )}
        
        {!showPaymentInstructions && !invoice.paymentInstructions && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPaymentInstructions(true)}
            className="text-neutral-400 border-neutral-700 hover:text-[#96ff01] hover:border-[#96ff01]"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Add Payment Info
          </Button>
        )}
      </div>

      {/* Summary */}
      <div className="bg-neutral-900/30 rounded-lg p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-neutral-400">Payment Terms:</span>
            <div className="font-medium text-white">
              {PAYMENT_TERMS.find(t => t.value === invoice.paymentTerms)?.label || 'Custom'}
            </div>
          </div>
          
          <div>
            <span className="text-neutral-400">Due Date:</span>
            <div className="font-medium text-white">
              {invoice.dueDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </div>
          </div>
          
          <div>
            <span className="text-neutral-400">Currency:</span>
            <div className="font-medium text-white">
              {invoice.currency}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
