import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Percent, Minus, Plus, AlertCircle } from 'lucide-react';
import { InvoiceTotals } from '../../types/invoice';
import { Button } from '../index';
import { InlineEditableField } from './InlineEditableField';

interface TotalsEditorProps {
  totals: InvoiceTotals;
  currency: string;
  onTotalsChange: (totals: InvoiceTotals) => void;
  validationError?: string;
}

export const TotalsEditor: React.FC<TotalsEditorProps> = ({
  totals,
  currency,
  onTotalsChange,
  validationError
}) => {
  const [showTaxSettings, setShowTaxSettings] = useState(totals.taxRate > 0);
  const [showDiscountSettings, setShowDiscountSettings] = useState(totals.discountRate > 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const updateTaxRate = (rate: number) => {
    const taxAmount = (totals.subtotal * rate) / 100;
    const total = totals.subtotal - totals.discountAmount + taxAmount;
    
    onTotalsChange({
      ...totals,
      taxRate: rate,
      taxAmount,
      total
    });
  };

  const updateDiscountRate = (rate: number) => {
    const discountAmount = (totals.subtotal * rate) / 100;
    const total = totals.subtotal - discountAmount + totals.taxAmount;
    
    onTotalsChange({
      ...totals,
      discountRate: rate,
      discountAmount,
      total
    });
  };

  const addTax = () => {
    setShowTaxSettings(true);
    if (totals.taxRate === 0) {
      updateTaxRate(8.5); // Default tax rate
    }
  };

  const removeTax = () => {
    updateTaxRate(0);
    setShowTaxSettings(false);
  };

  const addDiscount = () => {
    setShowDiscountSettings(true);
    if (totals.discountRate === 0) {
      updateDiscountRate(10); // Default discount rate
    }
  };

  const removeDiscount = () => {
    updateDiscountRate(0);
    setShowDiscountSettings(false);
  };

  const validateTaxRate = (value: string | number): string | null => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (num < 0) return 'Tax rate cannot be negative';
    if (num > 100) return 'Tax rate cannot exceed 100%';
    return null;
  };

  const validateDiscountRate = (value: string | number): string | null => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (num < 0) return 'Discount rate cannot be negative';
    if (num > 100) return 'Discount rate cannot exceed 100%';
    return null;
  };

  return (
    <div className="space-y-6">
      {validationError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-2 p-3 bg-red-900/20 border border-red-600 rounded-lg"
        >
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span className="text-red-300 text-sm">{validationError}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Calculation Breakdown */}
        <div className="space-y-4">
          {/* Subtotal */}
          <div className="flex items-center justify-between py-2">
            <span className="text-neutral-300">Subtotal</span>
            <span className="text-white font-medium font-mono">
              {formatCurrency(totals.subtotal)}
            </span>
          </div>

          {/* Discount Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-neutral-300">Discount</span>
                {!showDiscountSettings && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={addDiscount}
                    className="text-neutral-500 hover:text-[#edff00] p-1"
                    title="Add discount"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <span className="text-white font-medium font-mono">
                {totals.discountAmount > 0 ? `-${formatCurrency(totals.discountAmount)}` : '—'}
              </span>
            </div>
            
            <AnimatePresence>
              {showDiscountSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-neutral-800/50 rounded-lg p-4"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-1">
                      <label className="block text-sm text-neutral-400 mb-2">
                        Discount Rate (%)
                      </label>
                      <InlineEditableField
                        value={totals.discountRate}
                        onSave={(value) => updateDiscountRate(typeof value === 'string' ? parseFloat(value) || 0 : value)}
                        type="number"
                        min={0}
                        max={100}
                        step={0.1}
                        validation={validateDiscountRate}
                        formatDisplay={(value) => `${value}%`}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={removeDiscount}
                      className="text-red-400 hover:text-red-300 mt-6"
                      title="Remove discount"
                    >
                      Remove
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tax Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-neutral-300">Tax</span>
                {!showTaxSettings && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={addTax}
                    className="text-neutral-500 hover:text-[#edff00] p-1"
                    title="Add tax"
                  >
                    <Percent className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <span className="text-white font-medium font-mono">
                {totals.taxAmount > 0 ? formatCurrency(totals.taxAmount) : '—'}
              </span>
            </div>
            
            <AnimatePresence>
              {showTaxSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-neutral-800/50 rounded-lg p-4"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-1">
                      <label className="block text-sm text-neutral-400 mb-2">
                        Tax Rate (%)
                      </label>
                      <InlineEditableField
                        value={totals.taxRate}
                        onSave={(value) => updateTaxRate(typeof value === 'string' ? parseFloat(value) || 0 : value)}
                        type="number"
                        min={0}
                        max={100}
                        step={0.1}
                        validation={validateTaxRate}
                        formatDisplay={(value) => `${value}%`}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={removeTax}
                      className="text-red-400 hover:text-red-300 mt-6"
                      title="Remove tax"
                    >
                      Remove
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Divider */}
          <div className="border-t border-neutral-700 my-4"></div>

          {/* Total */}
          <div className="flex items-center justify-between py-3 bg-gradient-to-r from-[#edff00]/10 to-transparent rounded-lg px-4">
            <span className="text-xl font-semibold text-white">Total</span>
            <span className="text-2xl font-bold text-[#edff00] font-mono">
              {formatCurrency(totals.total)}
            </span>
          </div>
        </div>

        {/* Right Column - Visual Total Display */}
        <div className="flex items-center justify-center">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-[#edff00]/20 to-[#edff00]/5 border border-[#edff00]/30 rounded-2xl p-8 text-center max-w-sm w-full"
          >
            <div className="flex items-center justify-center mb-4">
              <Calculator className="w-8 h-8 text-[#edff00]" />
            </div>
            <div className="text-sm text-neutral-400 mb-2">Invoice Total</div>
            <div className="text-4xl font-bold text-[#edff00] mb-2 font-mono">
              {formatCurrency(totals.total).replace(/[^\d.,]/g, '')}
            </div>
            <div className="text-sm text-neutral-500 uppercase tracking-wider">
              {currency}
            </div>
            
            {/* Calculation Summary */}
            <div className="mt-4 pt-4 border-t border-neutral-700 text-xs text-neutral-400 space-y-1">
              <div>Subtotal: {formatCurrency(totals.subtotal)}</div>
              {totals.discountAmount > 0 && (
                <div className="text-red-400">Discount: -{formatCurrency(totals.discountAmount)}</div>
              )}
              {totals.taxAmount > 0 && (
                <div>Tax: {formatCurrency(totals.taxAmount)}</div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quick Actions */}
      {(!showTaxSettings || !showDiscountSettings) && (
        <div className="pt-6 border-t border-neutral-800">
          <div className="flex items-center justify-center space-x-4">
            {!showTaxSettings && (
              <Button
                variant="outline"
                size="sm"
                onClick={addTax}
                className="text-neutral-400 border-neutral-700 hover:text-[#edff00] hover:border-[#edff00]"
              >
                <Percent className="w-4 h-4 mr-2" />
                Add Tax
              </Button>
            )}
            
            {!showDiscountSettings && (
              <Button
                variant="outline"
                size="sm"
                onClick={addDiscount}
                className="text-neutral-400 border-neutral-700 hover:text-[#edff00] hover:border-[#edff00]"
              >
                <Minus className="w-4 h-4 mr-2" />
                Add Discount
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
