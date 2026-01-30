import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Copy,
  AlertCircle
} from 'lucide-react';
import { InvoiceItem } from '../../types/invoice';
import { Button } from '../index';
import { InlineEditableField } from './InlineEditableField';
import { MoneyInputOptimized } from './MoneyInputOptimized';

interface InvoiceItemsEditorProps {
  items: InvoiceItem[];
  currency: string;
  onItemsChange: (items: InvoiceItem[]) => void;
  validationError?: string;
}

// Item suggestions based on common services
const ITEM_SUGGESTIONS = [
  'Website Design',
  'Web Development',
  'Logo Design',
  'Consulting Services',
  'Project Management',
  'Content Writing',
  'SEO Services',
  'Social Media Management',
  'Graphic Design',
  'Video Production',
  'Photography',
  'Copywriting',
  'Brand Strategy',
  'UI/UX Design',
  'Database Development'
];

const createNewItem = (): InvoiceItem => ({
  id: Date.now().toString() + Math.random(),
  description: '',
  quantity: 1,
  rate: 0,
  amount: 0
});

export const InvoiceItemsEditor: React.FC<InvoiceItemsEditorProps> = ({
  items,
  currency,
  onItemsChange,
  validationError
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [showSuggestions, setShowSuggestions] = useState<string | null>(null);
  const [suggestionFilter, setSuggestionFilter] = useState('');

  const updateItem = useCallback((index: number, updates: Partial<InvoiceItem>) => {
    const newItems = [...items];
    const updatedItem = { ...newItems[index], ...updates };
    
    // Recalculate amount when quantity or rate changes
    if ('quantity' in updates || 'rate' in updates) {
      updatedItem.amount = updatedItem.quantity * updatedItem.rate;
    }
    
    newItems[index] = updatedItem;
    onItemsChange(newItems);
  }, [items, onItemsChange]);

  const addItem = useCallback(() => {
    const newItem = createNewItem();
    onItemsChange([...items, newItem]);
  }, [items, onItemsChange]);

  const removeItem = useCallback((index: number) => {
    if (items.length <= 1) return; // Keep at least one item
    const newItems = items.filter((_, i) => i !== index);
    onItemsChange(newItems);
  }, [items, onItemsChange]);

  const duplicateItem = useCallback((index: number) => {
    const itemToDuplicate = items[index];
    const duplicatedItem = {
      ...itemToDuplicate,
      id: Date.now().toString() + Math.random(),
      description: `${itemToDuplicate.description} (Copy)`
    };
    const newItems = [...items];
    newItems.splice(index + 1, 0, duplicatedItem);
    onItemsChange(newItems);
  }, [items, onItemsChange]);

  const handleDescriptionChange = (index: number, value: string | number) => {
    updateItem(index, { description: value.toString() });
    setSuggestionFilter(value.toString());
    
    if (value.toString().length > 0) {
      setShowSuggestions(items[index].id);
    } else {
      setShowSuggestions(null);
    }
  };

  const selectSuggestion = (index: number, suggestion: string) => {
    updateItem(index, { description: suggestion });
    setShowSuggestions(null);
    setSuggestionFilter('');
  };

  const filteredSuggestions = ITEM_SUGGESTIONS.filter(suggestion =>
    suggestion.toLowerCase().includes(suggestionFilter.toLowerCase()) &&
    suggestion.toLowerCase() !== suggestionFilter.toLowerCase()
  );

  // Drag and drop functionality
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newItems = [...items];
    const draggedItem = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, draggedItem);
    
    setDraggedIndex(index);
    onItemsChange(newItems);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const validateDescription = (value: string | number): string | null => {
    const str = value.toString().trim();
    if (!str) return 'Description is required';
    if (str.length < 3) return 'Description must be at least 3 characters';
    return null;
  };

  const validateQuantity = (value: string | number): string | null => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (num <= 0) return 'Quantity must be greater than 0';
    return null;
  };

  const validateRate = (value: number): string | null => {
    if (value < 0) return 'Rate cannot be negative';
    return null;
  };

  return (
    <div className="p-4">
      {validationError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-2 mb-4 p-3 bg-destructive/10 border border-destructive rounded-lg"
        >
          <AlertCircle className="w-4 h-4 text-destructive" />
          <span className="text-destructive text-sm">{validationError}</span>
        </motion.div>
      )}

      <div className="space-y-4">
        <AnimatePresence>
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card-modern p-3 sm:p-4 group hover:border-border transition-colors"
              draggable
              onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, index)}
              onDragOver={(e) => handleDragOver(e as unknown as React.DragEvent, index)}
              onDragEnd={handleDragEnd}
            >
              {/* Mobile Layout: Stack vertically */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:space-x-4">
                {/* Drag Handle - Hidden on very small screens, shown on hover for larger */}
                <div className="hidden sm:flex items-center justify-center pt-2">
                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Content */}
                <div className="flex-1 space-y-4 min-w-0">
                  {/* Description */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Description
                    </label>
                    <InlineEditableField
                      value={item.description}
                      onSave={(value) => handleDescriptionChange(index, value)}
                      placeholder="Enter item description..."
                      multiline
                      rows={2}
                      validation={validateDescription}
                      className="w-full"
                      displayClassName="min-h-[2.5rem]"
                    />
                    
                    {/* Suggestions Dropdown */}
                    {showSuggestions === item.id && filteredSuggestions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-xl z-50 max-h-40 overflow-y-auto"
                      >
                        {filteredSuggestions.slice(0, 5).map((suggestion) => (
                          <div
                            key={suggestion}
                            className="px-3 py-2 hover:bg-secondary cursor-pointer text-foreground text-sm transition-colors"
                            onClick={() => selectSuggestion(index, suggestion)}
                          >
                            {suggestion}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </div>

                  {/* Quantity, Rate, Amount - Stack on mobile, grid on larger screens */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <label className="block text-xs sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2">
                        Quantity
                      </label>
                      <InlineEditableField
                        value={item.quantity}
                        onSave={(value) => updateItem(index, { quantity: typeof value === 'string' ? parseFloat(value) || 1 : value })}
                        type="number"
                        min={0.01}
                        step={0.01}
                        validation={validateQuantity}
                        className="w-full"
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="block text-xs sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2">
                        Rate ({currency})
                      </label>
                      <MoneyInputOptimized
                        value={item.rate}
                        onChange={(value) => updateItem(index, { rate: value })}
                        currency={currency}
                        validation={validateRate}
                        className="w-full"
                      />
                    </div>

                    <div className="min-w-0 col-span-2 sm:col-span-1">
                      <label className="block text-xs sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2">
                        Amount
                      </label>
                      <div className="flex items-center h-10 px-3 py-2 bg-secondary border border-border rounded-lg">
                        <span className="font-mono font-semibold text-primary truncate">
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: currency,
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          }).format(item.amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions - Horizontal on mobile, vertical on larger screens */}
                <div className="flex flex-row sm:flex-col justify-end space-x-2 sm:space-x-0 sm:space-y-2 pt-3 sm:pt-2 border-t sm:border-t-0 border-border mt-3 sm:mt-0">
                  <button
                    onClick={() => duplicateItem(index)}
                    className="btn btn-ghost btn-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                    title="Duplicate item"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => removeItem(index)}
                    disabled={items.length <= 1}
                    className="btn btn-ghost btn-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all disabled:opacity-25 text-destructive hover:text-destructive"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Item Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-2 border-dashed border-border rounded-lg p-4 sm:p-6 text-center hover:border-primary transition-colors group"
        >
          <button
            onClick={addItem}
            className="btn btn-ghost text-muted-foreground hover:text-primary group-hover:text-primary transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Item
          </button>
          
          <div className="mt-2 text-xs text-muted-foreground hidden sm:block">
            Click to add a new line item
          </div>
        </motion.div>

        {/* Helper Text - Hidden on mobile */}
        <div className="text-xs text-muted-foreground text-center hidden sm:block">
          Drag items to reorder • Use Tab to navigate between fields
        </div>
      </div>
    </div>
  );
};
