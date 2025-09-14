import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Edit3, Building2 } from 'lucide-react';
import { CompanySettings } from '../../hooks/useCompanySettings';
import { Invoice } from '../../types/invoice';
import { Input } from '../index';

interface InvoiceHeaderProps {
  companySettings: CompanySettings;
  invoice: Invoice;
  onUpdate: (updates: Partial<Invoice>) => void;
}

export const InvoiceHeader: React.FC<InvoiceHeaderProps> = ({
  companySettings,
  invoice,
  onUpdate
}) => {
  const [logoError, setLogoError] = useState(false);
  const [editingInvoiceNumber, setEditingInvoiceNumber] = useState(false);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDateChange = (field: 'issueDate' | 'dueDate', value: string) => {
    const date = new Date(value);
    onUpdate({ [field]: date });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-neutral-800 text-neutral-300';
      case 'sent': return 'bg-blue-900/30 text-blue-400';
      case 'paid': return 'bg-green-900/30 text-[#96ff01]';
      case 'overdue': return 'bg-red-900/30 text-red-400';
      default: return 'bg-neutral-800 text-neutral-300';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0E141B] border border-neutral-800 rounded-lg p-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Company Information */}
        <div className="space-y-4">
          {/* Logo or Company Name */}
          <div className="flex items-start space-x-4">
            {companySettings.logo && !logoError ? (
              <img
                src={companySettings.logo}
                alt={companySettings.companyName}
                className="w-16 h-16 object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="w-16 h-16 bg-[#96ff01] text-black rounded-lg flex items-center justify-center">
                <Building2 className="w-8 h-8" />
              </div>
            )}
            
            <div>
              <h1 className="text-2xl font-bold text-white">
                {companySettings.companyName}
              </h1>
              {companySettings.website && (
                <p className="text-neutral-400 text-sm">
                  {companySettings.website}
                </p>
              )}
            </div>
          </div>

          {/* Company Details */}
          <div className="text-sm text-neutral-300 space-y-1">
            {companySettings.address.street && (
              <div>{companySettings.address.street}</div>
            )}
            {(companySettings.address.city || companySettings.address.state) && (
              <div>
                {companySettings.address.city}
                {companySettings.address.city && companySettings.address.state && ', '}
                {companySettings.address.state} {companySettings.address.zipCode}
              </div>
            )}
            {companySettings.phone && (
              <div>{companySettings.phone}</div>
            )}
            {companySettings.email && (
              <div>{companySettings.email}</div>
            )}
          </div>
        </div>

        {/* Invoice Details */}
        <div className="space-y-6">
          {/* Invoice Title and Number */}
          <div>
            <h2 className="text-3xl font-bold text-white mb-4">INVOICE</h2>
            
            <div className="space-y-4">
              {/* Invoice Number */}
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-neutral-300 w-20">
                  Number:
                </label>
                {editingInvoiceNumber ? (
                  <Input
                    value={invoice.invoiceNumber}
                    onChange={(e) => onUpdate({ invoiceNumber: e.target.value })}
                    onBlur={() => setEditingInvoiceNumber(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setEditingInvoiceNumber(false);
                    }}
                    className="bg-neutral-900 border-neutral-700 text-white text-lg font-mono"
                    autoFocus
                  />
                ) : (
                  <div
                    className="flex items-center space-x-2 cursor-pointer group"
                    onClick={() => setEditingInvoiceNumber(true)}
                  >
                    <span className="text-lg font-mono text-white">
                      {invoice.invoiceNumber}
                    </span>
                    <Edit3 className="w-4 h-4 text-neutral-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
              </div>

              {/* Status */}
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-neutral-300 w-20">
                  Status:
                </label>
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(invoice.status)}`}>
                  {invoice.status}
                </span>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Issue Date
              </label>
              <Input
                type="date"
                value={invoice.issueDate.toISOString().split('T')[0]}
                onChange={(e) => handleDateChange('issueDate', e.target.value)}
                className="bg-neutral-900 border-neutral-700 text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Due Date
              </label>
              <Input
                type="date"
                value={invoice.dueDate.toISOString().split('T')[0]}
                onChange={(e) => handleDateChange('dueDate', e.target.value)}
                className="bg-neutral-900 border-neutral-700 text-white"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
