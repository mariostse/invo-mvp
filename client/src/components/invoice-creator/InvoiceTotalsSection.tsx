import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, Percent, Minus, DollarSign } from 'lucide-react';
import { InvoiceTotals } from '../../types/invoice';
import { Input, Button } from '../index';

interface InvoiceTotalsSectionProps {
  totals: InvoiceTotals;
  currency: string;
  onTotalsChange: (totals: InvoiceTotals) => void;
}

export const InvoiceTotalsSection: React.FC<InvoiceTotalsSectionProps> = ({
  totals,
  currency,
  onTotalsChange
}) => {
  const [showTaxSettings, setShowTaxSettings] = useState(false);
  const [showDiscountSettings, setShowDiscountSettings] = useState(false);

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

  const toggleTax = () => {
    if (totals.taxRate > 0) {
      updateTaxRate(0);
      setShowTaxSettings(false);
    } else {
      setShowTaxSettings(true);
    }
  };

  const toggleDiscount = () => {
    if (totals.discountRate > 0) {
      updateDiscountRate(0);
      setShowDiscountSettings(false);
    } else {
      setShowDiscountSettings(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0E141B] border border-neutral-800 rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between p-6 border-b border-neutral-800">
        <div className="flex items-center space-x-3">
          <Calculator className="w-5 h-5 text-[#96ff01]" />
          <h3 className="text-lg font-semibold text-white">Invoice Total</h3>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Calculation Breakdown */}
          <div className="space-y-4">
            {/* Subtotal */}
            <div className="flex items-center justify-between py-2">
              <span className="text-neutral-300">Subtotal</span>
              <span className="text-white font-medium">
                {formatCurrency(totals.subtotal)}
              </span>
            </div>

            {/* Discount */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-neutral-300">Discount</span>
                  {totals.discountRate === 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={toggleDiscount}
                      className="text-neutral-500 hover:text-[#96ff01] p-1"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <span className="text-white font-medium">
                  {totals.discountAmount > 0 ? `-${formatCurrency(totals.discountAmount)}` : '—'}
                </span>
              </div>
              
              {(showDiscountSettings || totals.discountRate > 0) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex items-center space-x-2"
                >
                  <div className="relative flex-1">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={totals.discountRate}
                      onChange={(e) => updateDiscountRate(parseFloat(e.target.value) || 0)}
                      className="bg-neutral-900 border-neutral-700 text-white pr-8"
                      placeholder="0"
                    />
                    <Percent className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      updateDiscountRate(0);
                      setShowDiscountSettings(false);
                    }}
                    className="text-neutral-500 hover:text-red-400"
                  >
                    Remove
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Tax */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-neutral-300">Tax</span>
                  {totals.taxRate === 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={toggleTax}
                      className="text-neutral-500 hover:text-[#96ff01] p-1"
                    >
                      <Percent className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <span className="text-white font-medium">
                  {totals.taxAmount > 0 ? formatCurrency(totals.taxAmount) : '—'}
                </span>
              </div>
              
              {(showTaxSettings || totals.taxRate > 0) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex items-center space-x-2"
                >
                  <div className="relative flex-1">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={totals.taxRate}
                      onChange={(e) => updateTaxRate(parseFloat(e.target.value) || 0)}
                      className="bg-neutral-900 border-neutral-700 text-white pr-8"
                      placeholder="0"
                    />
                    <Percent className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      updateTaxRate(0);
                      setShowTaxSettings(false);
                    }}
                    className="text-neutral-500 hover:text-red-400"
                  >
                    Remove
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Divider */}
            <div className="border-t border-neutral-700 my-4"></div>

            {/* Total */}
            <div className="flex items-center justify-between py-2">
              <span className="text-lg font-semibold text-white">Total</span>
              <span className="text-2xl font-bold text-[#96ff01]">
                {formatCurrency(totals.total)}
              </span>
            </div>
          </div>

          {/* Right Column - Total Display */}
          <div className="flex items-center justify-center">
            <div className="bg-gradient-to-br from-[#96ff01]/10 to-[#96ff01]/5 border border-[#96ff01]/20 rounded-2xl p-8 text-center">
              <div className="flex items-center justify-center mb-4">
                <DollarSign className="w-8 h-8 text-[#96ff01]" />
              </div>
              <div className="text-sm text-neutral-400 mb-2">Invoice Total</div>
              <div className="text-4xl font-bold text-[#96ff01] mb-2">
                {formatCurrency(totals.total).replace(/[^\d.,]/g, '')}
              </div>
              <div className="text-sm text-neutral-500 uppercase tracking-wider">
                {currency}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 pt-6 border-t border-neutral-800">
          <div className="flex items-center justify-center space-x-4">
            {totals.taxRate === 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTax}
                className="text-neutral-400 border-neutral-700 hover:text-[#96ff01] hover:border-[#96ff01]"
              >
                <Percent className="w-4 h-4 mr-2" />
                Add Tax
              </Button>
            )}
            
            {totals.discountRate === 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleDiscount}
                className="text-neutral-400 border-neutral-700 hover:text-[#96ff01] hover:border-[#96ff01]"
              >
                <Minus className="w-4 h-4 mr-2" />
                Add Discount
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
