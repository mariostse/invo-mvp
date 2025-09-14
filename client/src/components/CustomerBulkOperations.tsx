import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trash2, 
  Download, 
  MoreHorizontal,
  Check,
  X,
  AlertTriangle,
  FileText,
  FileSpreadsheet,
  FileCode,
  Eye
} from 'lucide-react';
import { CustomerBulkOperation, CustomerExportOptions } from '../types/customer';

interface CustomerBulkOperationsProps {
  selectedCustomers: number[];
  onBulkOperation: (operation: CustomerBulkOperation) => void;
  onClearSelection: () => void;
  className?: string;
}

const CustomerBulkOperations: React.FC<CustomerBulkOperationsProps> = ({
  selectedCustomers,
  onBulkOperation,
  onClearSelection,
  className = ''
}) => {
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'xlsx' | 'csv'>('xlsx');

  const exportFormats = [
    { value: 'pdf', label: 'PDF', icon: FileText, description: 'Portable Document Format' },
    { value: 'xlsx', label: 'Excel', icon: FileSpreadsheet, description: 'Microsoft Excel Spreadsheet' },
    { value: 'csv', label: 'CSV', icon: FileSpreadsheet, description: 'Comma Separated Values' },

  ];

  const handleBulkDelete = () => {
    if (selectedCustomers.length === 0) return;
    
    onBulkOperation({
      type: 'delete',
      operation: 'delete',
      customerIds: selectedCustomers
    });
  };

  const handleBulkExport = () => {
    if (selectedCustomers.length === 0) return;
    
    const exportOptions: CustomerExportOptions = {
      format: exportFormat,
      includeArchived: false,
      fields: [
        'companyName',
        'contactPerson',
        'email',
        'phone',
        'website',
        'taxNumber',
        'paymentTerms',
        'creditLimit',
        'currency',
        'status',
        'createdAt'
      ]
    };

    onBulkOperation({
      type: 'export',
      operation: 'export',
      customerIds: selectedCustomers,
      data: exportOptions
    });
    
    setShowExportOptions(false);
  };

  const handleStatusUpdate = (status: 'active' | 'inactive' | 'archived') => {
    if (selectedCustomers.length === 0) return;
    
    onBulkOperation({
      type: 'status_update',
      operation: 'status_update',
      customerIds: selectedCustomers,
      data: { status }
    });
  };

  if (selectedCustomers.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={`bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-blue-400" />
            <span className="text-sm font-medium text-blue-300">
              {selectedCustomers.length} customer{selectedCustomers.length !== 1 ? 's' : ''} selected
            </span>
          </div>
          <button
            onClick={onClearSelection}
            className="text-blue-400 hover:text-blue-300 text-sm hover:underline"
          >
            Clear selection
          </button>
        </div>

        <div className="flex items-center space-x-2">
          {/* Export Options */}
          <div className="relative">
            <button
              onClick={() => setShowExportOptions(!showExportOptions)}
              className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-blue-300 bg-blue-500/20 border border-blue-500/30 rounded-md hover:bg-blue-500/30 hover:text-blue-200 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>

            <AnimatePresence>
              {showExportOptions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 top-full mt-2 w-64 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50"
                >
                  <div className="p-3 border-b border-gray-600">
                    <h4 className="text-sm font-medium text-white">Export Format</h4>
                  </div>
                  <div className="p-2">
                    {exportFormats.map((format) => (
                      <button
                        key={format.value}
                        onClick={() => setExportFormat(format.value as any)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-md transition-colors ${
                          exportFormat === format.value
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        <format.icon className="h-4 w-4" />
                        <div>
                          <div className="text-sm font-medium">{format.label}</div>
                          <div className="text-xs text-gray-400">{format.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="p-3 border-t border-gray-600">
                    <button
                      onClick={handleBulkExport}
                      className="w-full px-3 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                      Export {selectedCustomers.length} Customer{selectedCustomers.length !== 1 ? 's' : ''}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Status Update */}
          <div className="relative group">
            <button className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-yellow-300 bg-yellow-500/20 border border-yellow-500/30 rounded-md hover:bg-yellow-500/30 hover:text-yellow-200 transition-colors">
              <MoreHorizontal className="h-4 w-4" />
              <span>Status</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-gray-600 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2 space-y-1">
                <button
                  onClick={() => handleStatusUpdate('active')}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-green-300 hover:bg-green-500/20 rounded-md transition-colors"
                >
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Set Active</span>
                </button>
                <button
                  onClick={() => handleStatusUpdate('inactive')}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-yellow-300 hover:bg-yellow-500/20 rounded-md transition-colors"
                >
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>Set Inactive</span>
                </button>
                <button
                  onClick={() => handleStatusUpdate('archived')}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-500/20 rounded-md transition-colors"
                >
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <span>Set Archived</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bulk Delete */}
          <button
            onClick={handleBulkDelete}
            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-red-300 bg-red-500/20 border border-red-500/30 rounded-md hover:bg-red-500/30 hover:text-red-200 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Warning for bulk delete */}
      <AnimatePresence>
        {selectedCustomers.length > 5 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-md"
          >
            <div className="flex items-center space-x-2 text-yellow-300">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm">
                You are about to perform an operation on {selectedCustomers.length} customers. 
                This action cannot be undone.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CustomerBulkOperations;
