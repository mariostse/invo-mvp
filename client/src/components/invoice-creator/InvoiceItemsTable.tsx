import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  ShoppingCart,
  ChevronDown
} from 'lucide-react';
import { InvoiceItem } from '../../types/invoice';
import { Input, Button } from '../index';

interface InvoiceItemsTableProps {
  items: InvoiceItem[];
  currency: string;
  onItemsChange: (items: InvoiceItem[]) => void;
}

// Mock item suggestions based on previously used items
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
  'Video Production'
];

const createNewItem = (): InvoiceItem => ({
  id: Date.now().toString() + Math.random(),
  description: '',
  quantity: 1,
  rate: 0,
  amount: 0
});

export const InvoiceItemsTable: React.FC<InvoiceItemsTableProps> = ({
  items,
  currency,
  onItemsChange
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState<string | null>(null);
  const [suggestionFilter, setSuggestionFilter] = useState('');
  
  const tableRef = useRef<HTMLDivElement>(null);

  // Ensure at least one item exists
  useEffect(() => {
    if (items.length === 0) {
      onItemsChange([createNewItem()]);
    }
  }, [items.length, onItemsChange]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const updateItem = (index: number, updates: Partial<InvoiceItem>) => {
    const newItems = [...items];
    const updatedItem = { ...newItems[index], ...updates };
    
    // Recalculate amount when quantity or rate changes
    if ('quantity' in updates || 'rate' in updates) {
      updatedItem.amount = updatedItem.quantity * updatedItem.rate;
    }
    
    newItems[index] = updatedItem;
    onItemsChange(newItems);
  };

  const addItem = () => {
    const newItem = createNewItem();
    onItemsChange([...items, newItem]);
    
    // Focus the new item's description field
    setTimeout(() => {
      const newItemElement = document.querySelector(`[data-item-id="${newItem.id}"] input[data-field="description"]`);
      if (newItemElement) {
        (newItemElement as HTMLInputElement).focus();
      }
    }, 100);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return; // Keep at least one item
    const newItems = items.filter((_, i) => i !== index);
    onItemsChange(newItems);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number, field: string) => {
    if (e.key === 'Tab') {
      // Handle tab navigation
      const isLastField = field === 'rate';
      const isLastItem = index === items.length - 1;
      
      if (isLastField && isLastItem && !e.shiftKey) {
        // Add new item when tabbing from last field of last item
        e.preventDefault();
        addItem();
      }
    } else if (e.key === 'Enter' && field === 'description') {
      // Add new item when pressing Enter in description field
      e.preventDefault();
      addItem();
    }
  };

  const handleDescriptionChange = (index: number, value: string) => {
    updateItem(index, { description: value });
    setSuggestionFilter(value);
    
    if (value.length > 0) {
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
  const handleDragStart = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0E141B] border border-neutral-800 rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between p-6 border-b border-neutral-800">
        <div className="flex items-center space-x-3">
          <ShoppingCart className="w-5 h-5 text-[#96ff01]" />
          <h3 className="text-lg font-semibold text-white">Invoice Items</h3>
          <span className="text-sm text-neutral-400">
            ({items.length} {items.length === 1 ? 'item' : 'items'})
          </span>
        </div>
      </div>

      <div className="overflow-x-auto" ref={tableRef}>
        <table className="w-full">
          <thead className="bg-neutral-900">
            <tr>
              <th className="w-8 px-2 py-3"></th>
              <th className="text-left px-4 py-3 text-sm font-medium text-neutral-400">
                Description
              </th>
              <th className="text-right px-4 py-3 text-sm font-medium text-neutral-400 w-24">
                Qty
              </th>
              <th className="text-right px-4 py-3 text-sm font-medium text-neutral-400 w-32">
                Rate
              </th>
              <th className="text-right px-4 py-3 text-sm font-medium text-neutral-400 w-32">
                Amount
              </th>
              <th className="w-12 px-2 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.tr
                  key={item.id}
                  data-item-id={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`group hover:bg-neutral-900/50 ${
                    focusedItemId === item.id ? 'bg-neutral-900/30' : ''
                  }`}
                  draggable
                  onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent<HTMLTableRowElement>, index)}
                  onDragOver={(e) => handleDragOver(e as unknown as React.DragEvent<HTMLTableRowElement>, index)}
                  onDragEnd={handleDragEnd}
                >
                  {/* Drag Handle */}
                  <td className="px-2 py-4">
                    <div className="flex items-center justify-center">
                      <GripVertical className="w-4 h-4 text-neutral-600 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </td>

                  {/* Description */}
                  <td className="px-4 py-4 relative">
                    <Input
                      data-field="description"
                      value={item.description}
                      onChange={(e) => handleDescriptionChange(index, e.target.value)}
                      onFocus={() => setFocusedItemId(item.id)}
                      onBlur={() => {
                        setFocusedItemId(null);
                        setTimeout(() => setShowSuggestions(null), 200);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, index, 'description')}
                      placeholder="Item description..."
                      className="bg-transparent border-0 text-white placeholder-neutral-500 focus:bg-neutral-900 focus:border focus:border-[#96ff01] rounded px-3 py-2"
                    />
                    
                    {/* Suggestions Dropdown */}
                    {showSuggestions === item.id && filteredSuggestions.length > 0 && (
                      <div className="absolute top-full left-4 right-4 mt-1 bg-[#0E141B] border border-neutral-700 rounded-lg shadow-xl z-50 max-h-40 overflow-y-auto">
                        {filteredSuggestions.slice(0, 5).map((suggestion) => (
                          <div
                            key={suggestion}
                            className="px-3 py-2 hover:bg-neutral-900 cursor-pointer text-white text-sm"
                            onMouseDown={() => selectSuggestion(index, suggestion)}
                          >
                            {suggestion}
                          </div>
                        ))}
                      </div>
                    )}
                  </td>

                  {/* Quantity */}
                  <td className="px-4 py-4">
                    <Input
                      data-field="quantity"
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, { quantity: parseFloat(e.target.value) || 0 })}
                      onFocus={() => setFocusedItemId(item.id)}
                      onBlur={() => setFocusedItemId(null)}
                      onKeyDown={(e) => handleKeyDown(e, index, 'quantity')}
                      className="bg-transparent border-0 text-white text-right focus:bg-neutral-900 focus:border focus:border-[#96ff01] rounded px-3 py-2 w-full"
                    />
                  </td>

                  {/* Rate */}
                  <td className="px-4 py-4">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm">
                        {currency === 'USD' ? '$' : currency}
                      </span>
                      <Input
                        data-field="rate"
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) => updateItem(index, { rate: parseFloat(e.target.value) || 0 })}
                        onFocus={() => setFocusedItemId(item.id)}
                        onBlur={() => setFocusedItemId(null)}
                        onKeyDown={(e) => handleKeyDown(e, index, 'rate')}
                        className="bg-transparent border-0 text-white text-right focus:bg-neutral-900 focus:border focus:border-[#96ff01] rounded pl-8 pr-3 py-2 w-full"
                      />
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-4">
                    <div className="text-right font-medium text-white">
                      {formatCurrency(item.amount)}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-2 py-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={items.length <= 1}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Add Item Button */}
      <div className="p-6 border-t border-neutral-800">
        <Button
          variant="outline"
          onClick={addItem}
          className="w-full border-dashed border-neutral-700 hover:border-[#96ff01] text-[#96ff01] hover:bg-[#96ff01]/10 py-3"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Item
        </Button>
        
        <div className="mt-3 text-xs text-neutral-500 text-center">
          Press <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-xs">Tab</kbd> to navigate • 
          Press <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-xs">Enter</kbd> in description to add new item
        </div>
      </div>
    </motion.div>
  );
};
