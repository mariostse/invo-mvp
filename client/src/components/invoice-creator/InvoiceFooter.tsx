import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  CreditCard, 
  ChevronDown, 
  ChevronUp,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { Invoice, PaymentTerm } from '../../types/invoice';
import { Select, Button } from '../index';

interface InvoiceFooterProps {
  invoice: Invoice;
  onUpdate: (updates: Partial<Invoice>) => void;
  paymentTermsOptions: PaymentTerm[];
}

export const InvoiceFooter: React.FC<InvoiceFooterProps> = ({
  invoice,
  onUpdate,
  paymentTermsOptions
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0E141B] border border-neutral-800 rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between p-6 border-b border-neutral-800">
        <div className="flex items-center space-x-3">
          <FileText className="w-5 h-5 text-[#96ff01]" />
          <h3 className="text-lg font-semibold text-white">Additional Details</h3>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Payment Terms */}
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-3">
            <Calendar className="w-4 h-4 inline mr-2" />
            Payment Terms
          </label>
          <Select
            value={invoice.paymentTerms.toString()}
            onChange={handlePaymentTermsChange}
            className="bg-neutral-900 border-neutral-700 text-white"
            options={paymentTermsOptions.map(term => ({
              value: term.value.toString(),
              label: term.label
            }))}
          />
          <p className="text-xs text-neutral-500 mt-2">
            Due date will be automatically calculated based on payment terms
          </p>
        </div>

        {/* Notes Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-neutral-300">
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Notes
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotes(!showNotes)}
              className="text-neutral-500 hover:text-[#96ff01]"
            >
              {showNotes ? (
                <>
                  <ChevronUp className="w-4 h-4 mr-1" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 mr-1" />
                  Add Notes
                </>
              )}
            </Button>
          </div>
          
          {showNotes && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <textarea
                value={invoice.notes || ''}
                onChange={(e) => onUpdate({ notes: e.target.value })}
                placeholder="Add any additional notes or comments for your client..."
                className="w-full px-4 py-3 bg-neutral-900 text-white border border-neutral-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#96ff01] focus:border-[#96ff01] placeholder-neutral-500 resize-none"
                rows={3}
              />
              <p className="text-xs text-neutral-500 mt-2">
                These notes will appear on the invoice for your client to see
              </p>
            </motion.div>
          )}
        </div>

        {/* Payment Instructions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-neutral-300">
              <CreditCard className="w-4 h-4 inline mr-2" />
              Payment Instructions
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPaymentInstructions(!showPaymentInstructions)}
              className="text-neutral-500 hover:text-[#96ff01]"
            >
              {showPaymentInstructions ? (
                <>
                  <ChevronUp className="w-4 h-4 mr-1" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 mr-1" />
                  {invoice.paymentInstructions ? 'Edit' : 'Add Instructions'}
                </>
              )}
            </Button>
          </div>
          
          {showPaymentInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <textarea
                value={invoice.paymentInstructions || ''}
                onChange={(e) => onUpdate({ paymentInstructions: e.target.value })}
                placeholder="Add payment instructions (bank details, payment methods, etc.)..."
                className="w-full px-4 py-3 bg-neutral-900 text-white border border-neutral-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#96ff01] focus:border-[#96ff01] placeholder-neutral-500 resize-none"
                rows={4}
              />
              <p className="text-xs text-neutral-500 mt-2">
                Include bank details, preferred payment methods, or any special payment instructions
              </p>
            </motion.div>
          )}
        </div>

        {/* Summary */}
        <div className="bg-neutral-900/50 rounded-lg p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-neutral-400">Payment Terms:</span>
              <div className="font-medium text-white">
                {paymentTermsOptions.find(t => t.value === invoice.paymentTerms)?.label || 'Custom'}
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
    </motion.div>
  );
};
