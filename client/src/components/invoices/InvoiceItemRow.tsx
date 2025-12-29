import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trash2, 
  GripVertical,
  Calculator
} from 'lucide-react';
import { Input, Button, MoneyInput } from '../index';
import { InvoiceItemAttributes } from '../../types/invoice';

interface InvoiceItemRowProps {
  item: InvoiceItemAttributes;
  onUpdate: (id: number, updates: Partial<InvoiceItemAttributes>) => void;
  onRemove: (id: number) => void;
  onReorder: (id: number, direction: 'up' | 'down') => void;
  isFirst: boolean;
  isLast: boolean;
  currency: string;
}

export const InvoiceItemRow: React.FC<InvoiceItemRowProps> = ({
  item,
  onUpdate,
  onRemove,
  onReorder,
  isFirst,
  isLast,
  currency
}) => {
  const [localItem, setLocalItem] = useState<InvoiceItemAttributes>(item);
  const [isEditing, setIsEditing] = useState(false);

  // Update local item when prop changes
  useEffect(() => {
    setLocalItem(item);
  }, [item]);

  // Calculate line totals
  const calculateLineTotals = (updates: Partial<InvoiceItemAttributes>) => {
    const updatedItem = { ...localItem, ...updates };
    const quantity = updatedItem.quantity || 0;
    const unitPrice = updatedItem.unitPrice || 0;
    const discountPercentage = updatedItem.discountPercentage || 0;
    const taxPercentage = updatedItem.taxPercentage || 0;

    const lineSubtotal = quantity * unitPrice;
    const discountAmount = (lineSubtotal * discountPercentage) / 100;
    const taxableAmount = lineSubtotal - discountAmount;
    const taxAmount = (taxableAmount * taxPercentage) / 100;
    const lineTotal = lineSubtotal - discountAmount + taxAmount;

    return {
      discountAmount: Math.round(discountAmount * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      lineTotal: Math.round(lineTotal * 100) / 100
    };
  };

  // Handle field updates
  const handleFieldUpdate = (field: keyof InvoiceItemAttributes, value: any) => {
    const updates = { [field]: value };
    const calculatedTotals = calculateLineTotals(updates);
    
    const finalUpdates = {
      ...updates,
      ...calculatedTotals
    };

    setLocalItem((prev: InvoiceItemAttributes) => ({ ...prev, ...finalUpdates }));
    if (item.id !== undefined) {
      onUpdate(parseInt(item.id.toString()), finalUpdates);
    }
  };

  // Handle quantity change
  const handleQuantityChange = (value: string) => {
    const quantity = parseFloat(value) || 0;
    if (quantity >= 0) {
      handleFieldUpdate('quantity', quantity);
    }
  };

  // Handle unit price change (debounced via MoneyInput)
  const handleUnitPriceChange = (next: number) => {
    const unitPrice = Number.isFinite(next) ? next : 0;
    if (unitPrice >= 0) {
      handleFieldUpdate('unitPrice', unitPrice);
    }
  };

  // Handle discount percentage change
  const handleDiscountPercentageChange = (value: string) => {
    const discountPercentage = parseFloat(value) || 0;
    if (discountPercentage >= 0 && discountPercentage <= 100) {
      handleFieldUpdate('discountPercentage', discountPercentage);
    }
  };

  // Handle tax percentage change
  const handleTaxPercentageChange = (value: string) => {
    const taxPercentage = parseFloat(value) || 0;
    if (taxPercentage >= 0 && taxPercentage <= 100) {
      handleFieldUpdate('taxPercentage', taxPercentage);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <motion.tr
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="hover:bg-gray-50 transition-colors"
    >
      {/* Drag Handle */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="flex items-center space-x-2">
          <button
            className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          
          {/* Reorder buttons */}
          <div className="flex flex-col space-y-1">
            <button
              onClick={() => item.id !== undefined && onReorder(parseInt(item.id.toString()), 'up')}
              disabled={isFirst}
              className={`w-5 h-5 rounded text-xs ${
                isFirst 
                  ? 'text-gray-300 cursor-not-allowed' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
              title="Move up"
            >
              ↑
            </button>
            <button
              onClick={() => item.id !== undefined && onReorder(parseInt(item.id.toString()), 'down')}
              disabled={isLast}
              className={`w-5 h-5 rounded text-xs ${
                isLast 
                  ? 'text-gray-300 cursor-not-allowed' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
              title="Move down"
            >
              ↓
            </button>
          </div>
        </div>
      </td>

      {/* Description */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="space-y-2">
          <Input
            value={localItem.description}
            onChange={(e) => handleFieldUpdate('description', e.target.value)}
            placeholder="Item description"
            className="w-full text-sm"
            size="sm"
          />
          <Input
            value={localItem.itemCode || ''}
            onChange={(e) => handleFieldUpdate('itemCode', e.target.value)}
            placeholder="Item code (optional)"
            className="w-full text-sm"
            size="sm"
          />
        </div>
      </td>

      {/* Quantity */}
      <td className="px-3 py-4 whitespace-nowrap">
        <Input
          type="number"
          step="0.001"
          min="0.001"
          value={localItem.quantity}
          onChange={(e) => handleQuantityChange(e.target.value)}
          className="w-20 text-sm text-right"
          size="sm"
        />
      </td>

      {/* Unit Price */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="w-32">
          <MoneyInput
            currency={currency || 'USD'}
            value={localItem.unitPrice}
            onChange={handleUnitPriceChange}
          />
        </div>
      </td>

      {/* Discount */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="space-y-1">
          <Input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={localItem.discountPercentage}
            onChange={(e) => handleDiscountPercentageChange(e.target.value)}
            className="w-16 text-sm text-right"
            size="sm"
            placeholder="0"
          />
          <div className="text-xs text-gray-500 text-right">
            {formatCurrency(localItem.discountAmount || 0)}
          </div>
        </div>
      </td>

      {/* Tax */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="space-y-1">
          <Input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={localItem.taxPercentage}
            onChange={(e) => handleTaxPercentageChange(e.target.value)}
            className="w-16 text-sm text-right"
            size="sm"
            placeholder="0"
          />
          <div className="text-xs text-gray-500 text-right">
            {formatCurrency(localItem.taxAmount || 0)}
          </div>
        </div>
      </td>

      {/* Line Total */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="text-right">
          <div className="text-sm font-medium text-gray-900">
            {formatCurrency(localItem.lineTotal)}
          </div>
          <div className="text-xs text-gray-500">
            {formatCurrency(localItem.quantity * localItem.unitPrice)}
          </div>
        </div>
      </td>

      {/* Actions */}
      <td className="px-3 py-4 whitespace-nowrap">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
            className="text-gray-600 hover:text-gray-800"
            title="Toggle edit mode"
          >
            <Calculator className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => item.id !== undefined && onRemove(parseInt(item.id.toString()))}
            className="text-red-600 hover:text-red-800"
            title="Remove item"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </td>
    </motion.tr>
  );
};

export default InvoiceItemRow;