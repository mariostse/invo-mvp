import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Calculator,
  Percent,
  DollarSign,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button, Input, Select, Tooltip } from '../index';
import { InvoiceItemAttributes } from '../../types/invoice';

interface LineItemsTableProps {
  items: InvoiceItemAttributes[];
  currency: string;
  onItemsChange: (items: InvoiceItemAttributes[]) => void;
  readOnly?: boolean;
}

interface LineItemValidation {
  quantity: boolean;
  unitPrice: boolean;
  discount: boolean;
  tax: boolean;
}

export const LineItemsTable: React.FC<LineItemsTableProps> = ({
  items,
  currency,
  onItemsChange,
  readOnly = false
}) => {
  const [editingCell, setEditingCell] = useState<{ rowIndex: number; field: keyof InvoiceItemAttributes } | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<LineItemValidation[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showTaxColumn, setShowTaxColumn] = useState(true);
  const [showDiscountColumn, setShowDiscountColumn] = useState(true);
  
  const inputRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // Initialize validation errors
  useEffect(() => {
    setValidationErrors(items.map(() => ({
      quantity: true,
      unitPrice: true,
      discount: true,
      tax: true
    })));
  }, [items.length]);

  // Focus input when editing starts
  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLInputElement) {
        inputRef.current.select();
      }
    }
  }, [editingCell]);

  // Calculate line totals
  const calculateLineTotal = useCallback((item: InvoiceItemAttributes): number => {
    const quantity = item.quantity || 0;
    const unitPrice = item.unitPrice || 0;
    const discountPercentage = item.discountPercentage || 0;
    const taxPercentage = item.taxPercentage || 0;

    const subtotal = quantity * unitPrice;
    const discountAmount = subtotal * (discountPercentage / 100);
    const amountAfterDiscount = subtotal - discountAmount;
    const taxAmount = amountAfterDiscount * (taxPercentage / 100);

    return amountAfterDiscount + taxAmount;
  }, []);

  // Calculate invoice totals
  const calculateTotals = useCallback(() => {
    const totals = items.reduce((acc, item) => {
      const lineTotal = calculateLineTotal(item);
      return {
        subtotal: acc.subtotal + (item.quantity || 0) * (item.unitPrice || 0),
        totalDiscount: acc.totalDiscount + ((item.quantity || 0) * (item.unitPrice || 0) * (item.discountPercentage || 0) / 100),
        totalTax: acc.totalTax + (lineTotal - ((item.quantity || 0) * (item.unitPrice || 0) * (1 - (item.discountPercentage || 0) / 100))) * (item.taxPercentage || 0) / 100,
        total: acc.total + lineTotal
      };
    }, { subtotal: 0, totalDiscount: 0, totalTax: 0, total: 0 });

    return totals;
  }, [items, calculateLineTotal]);

  // Validate line item
  const validateLineItem = useCallback((item: InvoiceItemAttributes, index: number): LineItemValidation => {
    const validation: LineItemValidation = {
      quantity: (item.quantity || 0) > 0,
      unitPrice: (item.unitPrice || 0) >= 0,
      discount: (item.discountPercentage || 0) >= 0 && (item.discountPercentage || 0) <= 100,
      tax: !item.taxPercentage || (item.taxPercentage >= 0 && item.taxPercentage <= 100)
    };

    setValidationErrors(prev => {
      const newErrors = [...prev];
      newErrors[index] = validation;
      return newErrors;
    });

    return validation;
  }, []);

  // Start editing a cell
  const startEditing = useCallback((rowIndex: number, field: keyof InvoiceItemAttributes, value: any) => {
    if (readOnly) return;
    
    setEditingCell({ rowIndex, field });
    setEditingValue(String(value || ''));
  }, [readOnly]);

  // Save cell edit
  const saveEdit = useCallback(() => {
    if (!editingCell) return;

    const { rowIndex, field } = editingCell;
    const newItems = [...items];
    const item = { ...newItems[rowIndex] };

    // Convert value based on field type
    let convertedValue: any = editingValue;
    if (field === 'quantity' || field === 'sortOrder') {
      convertedValue = parseInt(editingValue) || 0;
    } else if (field === 'unitPrice' || field === 'discountPercentage' || field === 'taxPercentage') {
      convertedValue = parseFloat(editingValue) || 0;
    }

    (item as any)[field] = convertedValue;
    
    // Auto-calculate line total
    if (['quantity', 'unitPrice', 'discountPercentage', 'taxPercentage'].includes(field as string)) {
      item.lineTotal = calculateLineTotal(item);
    }

    newItems[rowIndex] = item;
    onItemsChange(newItems);

    // Validate the updated item
    validateLineItem(item, rowIndex);

    setEditingCell(null);
    setEditingValue('');
  }, [editingCell, editingValue, items, onItemsChange, calculateLineTotal, validateLineItem]);

  // Cancel cell edit
  const cancelEdit = useCallback(() => {
    setEditingCell(null);
    setEditingValue('');
  }, []);

  // Handle key press in edit mode
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Move to next cell or row
      if (editingCell) {
        const { rowIndex, field } = editingCell;
        const fields = ['description', 'quantity', 'unitPrice', 'discountPercentage', 'taxPercentage'];
        const currentFieldIndex = fields.indexOf(field as string);
        
        if (currentFieldIndex < fields.length - 1) {
          // Next field in same row
          const nextField = fields[currentFieldIndex + 1] as keyof InvoiceItemAttributes;
          startEditing(rowIndex, nextField, items[rowIndex][nextField]);
        } else if (rowIndex < items.length - 1) {
          // First field in next row
          startEditing(rowIndex + 1, 'description', items[rowIndex + 1].description);
        }
      }
    }
  }, [editingCell, saveEdit, cancelEdit, startEditing, items]);

  // Add new line item
  const addLineItem = useCallback(() => {
    const newItem: InvoiceItemAttributes = {
      id: Date.now().toString(), // Temporary ID
      invoiceId: 0,
      sortOrder: items.length + 1,
      description: '',
      quantity: 1,
      unitPrice: 0,
      discountPercentage: 0,
      taxPercentage: 0,
      lineTotal: 0,
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: undefined
    };

    const newItems = [...items, newItem];
    onItemsChange(newItems);
    
    // Start editing the new item's description
    setTimeout(() => {
      startEditing(newItems.length - 1, 'description', '');
    }, 100);
  }, [items, onItemsChange, startEditing]);

  // Remove line item
  const removeLineItem = useCallback((index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    
    // Update sort order for remaining items
    newItems.forEach((item, i) => {
      item.sortOrder = i + 1;
    });
    
    onItemsChange(newItems);
  }, [items, onItemsChange]);

  // Handle drag and drop reordering
  const handleReorder = useCallback((newOrder: InvoiceItemAttributes[]) => {
    // Update sort order
    newOrder.forEach((item, index) => {
      item.sortOrder = index + 1;
    });
    onItemsChange(newOrder);
  }, [onItemsChange]);

  // Format currency
  const formatCurrency = useCallback((amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, [currency]);

  // Format percentage
  const formatPercentage = useCallback((value: number): string => {
    return `${value.toFixed(2)}%`;
  }, []);

  // Render editable cell
  const renderEditableCell = useCallback((
    rowIndex: number, 
    field: keyof InvoiceItemAttributes, 
    value: any, 
    type: 'text' | 'number' | 'select' = 'text',
    options?: { value: any; label: string }[]
  ) => {
    const isEditing = editingCell?.rowIndex === rowIndex && editingCell?.field === field;
    const hasError = validationErrors[rowIndex] && !validationErrors[rowIndex][field as keyof LineItemValidation];

    if (isEditing) {
      if (type === 'select' && options) {
        return (
          <Select
            ref={inputRef as any}
            value={editingValue}
            options={options || []}
            onChange={(value) => setEditingValue(String(value))}
            onKeyDown={handleKeyPress}
            onBlur={saveEdit}
            className={`w-full ${hasError ? 'border-red-500' : ''}`}
          >
            {options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        );
      }

              return (
          <Input
            ref={inputRef as any}
            type={type}
          value={editingValue}
          onChange={(e) => setEditingValue(e.target.value)}
          onKeyDown={handleKeyPress}
          onBlur={saveEdit}
          className={`w-full ${hasError ? 'border-red-500' : ''}`}
        />
      );
    }

        const displayValue = value || '';

    return (
      <div
        className={`px-3 py-2 cursor-pointer hover:bg-gray-50 rounded ${hasError ? 'bg-red-50 border border-red-200' : ''}`}
        onClick={() => startEditing(rowIndex, field, value)}
      >
        <span className={hasError ? 'text-red-600' : ''}>
          {displayValue}
        </span>
        {hasError && (
          <AlertCircle className="w-4 h-4 text-red-500 inline ml-2" />
        )}
      </div>
    );
  }, [editingCell, editingValue, validationErrors, handleKeyPress, saveEdit, startEditing, formatCurrency, formatPercentage]);

  const totals = calculateTotals();

  return (
    <div className="space-y-4">
      {/* Table Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Line Items</h3>
        <div className="flex items-center space-x-4">
          {/* Column Toggles */}
          <div className="flex items-center space-x-2 text-sm">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showDiscountColumn}
                onChange={(e) => setShowDiscountColumn(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>Discount</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showTaxColumn}
                onChange={(e) => setShowTaxColumn(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>Tax</span>
            </label>
          </div>
          
          {!readOnly && (
            <Button
              onClick={addLineItem}
              variant="primary"
              size="sm"
              className="flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </Button>
          )}
        </div>
      </div>

      {/* Line Items Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden" ref={tableRef}>
        <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="divide-y divide-gray-200">
          <AnimatePresence>
            {items.map((item, index) => (
              <Reorder.Item
                key={item.id}
                value={item}
                as="div"
                className="bg-white hover:bg-gray-50 transition-colors"
                onDragStart={() => setDragIndex(index)}
                onDragEnd={() => setDragIndex(null)}
              >
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                  className={`grid grid-cols-12 gap-2 p-4 items-center ${
                    dragIndex === index ? 'opacity-50 scale-95' : ''
                  }`}
                >
                  {/* Drag Handle */}
                  <div className="col-span-1 flex items-center justify-center">
                    <GripVertical className="w-4 h-4 text-gray-400 cursor-grab active:cursor-grabbing" />
                  </div>

                  {/* Description */}
                  <div className="col-span-3">
                    {renderEditableCell(index, 'description', item.description, 'text')}
                  </div>

                  {/* Quantity */}
                  <div className="col-span-1">
                    {renderEditableCell(index, 'quantity', item.quantity, 'number')}
                  </div>

                  {/* Unit Price */}
                  <div className="col-span-2">
                    {renderEditableCell(index, 'unitPrice', item.unitPrice, 'number')}
                  </div>

                  {/* Discount */}
                  {showDiscountColumn && (
                    <div className="col-span-1">
                      {renderEditableCell(index, 'discountPercentage', item.discountPercentage, 'number')}
                    </div>
                  )}

                  {/* Tax */}
                  {showTaxColumn && (
                    <div className="col-span-1">
                      {renderEditableCell(index, 'taxPercentage', item.taxPercentage, 'number')}
                    </div>
                  )}

                  {/* Line Total */}
                  <div className="col-span-2 text-right font-medium text-gray-900">
                    {formatCurrency(calculateLineTotal(item))}
                  </div>

                  {/* Actions */}
                  {!readOnly && (
                    <div className="col-span-1 flex items-center justify-center space-x-1">
                      <Tooltip title="Calculate line total">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const updatedItem = { ...item, lineTotal: calculateLineTotal(item) };
                            const newItems = [...items];
                            newItems[index] = updatedItem;
                            onItemsChange(newItems);
                          }}
                          className="p-1 h-8 w-8"
                        >
                          <Calculator className="w-4 h-4" />
                        </Button>
                      </Tooltip>
                      
                      <Tooltip title="Remove item">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLineItem(index)}
                          className="p-1 h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </Tooltip>
                    </div>
                  )}
                </motion.div>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>

        {/* Empty State */}
        {items.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">No line items added</p>
            <p className="text-sm text-gray-400">
              {readOnly ? 'This invoice has no items' : 'Click "Add Item" to get started'}
            </p>
          </motion.div>
        )}
      </div>

      {/* Totals Summary */}
      {items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 border border-gray-200 rounded-lg p-4"
        >
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              
              {showDiscountColumn && totals.totalDiscount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Discount:</span>
                  <span className="font-medium text-green-600">-{formatCurrency(totals.totalDiscount)}</span>
                </div>
              )}
              
              {showTaxColumn && totals.totalTax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Tax:</span>
                  <span className="font-medium">{formatCurrency(totals.totalTax)}</span>
                </div>
              )}
              
              <div className="border-t border-gray-300 pt-2">
                <div className="flex justify-between text-xl font-semibold">
                  <span>Total:</span>
                  <span className="text-primary">{formatCurrency(totals.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="flex items-center space-x-2 mb-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span className="font-medium">Keyboard Shortcuts:</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <span><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Enter</kbd> Save changes</span>
          <span><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Escape</kbd> Cancel editing</span>
          <span><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Tab</kbd> Next field</span>
          <span><kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Click</kbd> Edit cell</span>
        </div>
      </div>
    </div>
  );
};

export default LineItemsTable;