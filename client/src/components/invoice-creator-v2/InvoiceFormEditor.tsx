import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  User, 
  ShoppingCart, 
  Calculator,
  FileText,
  AlertCircle,
  Plus,
  X,
  Settings
} from 'lucide-react';
import { Invoice, Client } from '../../types/invoice';
import { CompanySettings } from '../../hooks/useCompanySettings';
import { InlineEditableField } from './InlineEditableField';
import { ClientSelectorInline } from './ClientSelectorInline';
import { InvoiceItemsEditor } from './InvoiceItemsEditor';
import { TotalsEditor } from './TotalsEditor';
import { InvoiceMetadataEditor } from './InvoiceMetadataEditor';
import { PaymentTermsEditor } from './PaymentTermsEditor';

interface InvoiceFormEditorProps {
  invoice: Invoice;
  companySettings: CompanySettings;
  isComplete: boolean;
  formattedAddress: string;
  onUpdate: (updates: Partial<Invoice>) => void;
  validationErrors: Record<string, string>;
  customerId?: string | null;
}

export const InvoiceFormEditor: React.FC<InvoiceFormEditorProps> = ({
  invoice,
  companySettings,
  isComplete,
  formattedAddress,
  onUpdate,
  validationErrors,
  customerId
}) => {
  const [expandedSections, setExpandedSections] = useState({
    company: true,
    client: true,
    items: true,
    totals: true,
    details: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="h-full bg-background text-foreground">
      <div className="p-6 space-y-6">
        {/* Company Information Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-modern overflow-hidden"
        >
          <div 
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary transition-colors"
            onClick={() => toggleSection('company')}
          >
            <div className="flex items-center space-x-3">
              <Building2 className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Company Information</h3>
              {!isComplete && (
                <AlertCircle className="w-4 h-4 text-warning" />
              )}
            </div>
          </div>
          
          {expandedSections.company && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 pt-0 border-t border-border"
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Company Name
                    </label>
                    <div className="text-foreground font-medium">
                      {companySettings.companyName}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Email
                    </label>
                    <div className="text-foreground">
                      {companySettings.email || 'Not set'}
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Phone
                    </label>
                    <div className="text-foreground">
                      {companySettings.phone || 'Not set'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Website
                    </label>
                    <div className="text-foreground">
                      {companySettings.website || 'Not set'}
                    </div>
                  </div>
                </div>
                
                {formattedAddress && (
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Address
                    </label>
                    <div className="text-foreground whitespace-pre-line">
                      {formattedAddress}
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Default Currency
                    </label>
                    <div className="text-foreground font-medium">
                      {companySettings.defaultCurrency}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Default Tax Rate
                    </label>
                    <div className="text-foreground">
                      {companySettings.defaultTaxRate ? `${companySettings.defaultTaxRate}%` : 'Not set'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">
                      Payment Terms
                    </label>
                    <div className="text-foreground">
                      {companySettings.defaultPaymentTerms ? `${companySettings.defaultPaymentTerms} days` : 'Not set'}
                    </div>
                  </div>
                </div>
                
                {!isComplete && (
                  <div className="bg-warning/10 border border-warning rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="text-warning font-medium">Incomplete Company Setup</p>
                        <p className="text-muted-foreground">
                          Complete your company profile in Settings for professional invoices with your logo and branding.
                        </p>
                        <button
                          onClick={() => window.open('/account?tab=company', '_blank')}
                          className="btn btn-outline btn-sm mt-2 text-warning border-warning hover:bg-warning hover:text-black"
                        >
                          <Settings className="w-4 h-4 mr-1" />
                          Go to Settings
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Invoice Metadata Section */}
        <InvoiceMetadataEditor
          invoice={invoice}
          onUpdate={onUpdate}
          validationErrors={validationErrors}
        />

        {/* Client Information Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-modern overflow-hidden"
        >
          <div 
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary transition-colors"
            onClick={() => toggleSection('client')}
          >
            <div className="flex items-center space-x-3">
              <User className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Client Information</h3>
              {validationErrors.client && (
                <AlertCircle className="w-4 h-4 text-destructive" />
              )}
            </div>
          </div>
          
          {expandedSections.client && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 pt-0 border-t border-border"
            >
              <ClientSelectorInline
                selectedClient={invoice.client}
                onClientSelect={(client) => onUpdate({ client })}
                validationError={validationErrors.client}
                preselectedCustomerId={customerId}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Invoice Items Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-modern overflow-hidden"
        >
          <div 
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary transition-colors"
            onClick={() => toggleSection('items')}
          >
            <div className="flex items-center space-x-3">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Invoice Items</h3>
              <span className="text-sm text-muted-foreground">
                ({invoice.items.length} {invoice.items.length === 1 ? 'item' : 'items'})
              </span>
              {validationErrors.items && (
                <AlertCircle className="w-4 h-4 text-destructive" />
              )}
            </div>
          </div>
          
          {expandedSections.items && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-border"
            >
              <InvoiceItemsEditor
                items={invoice.items}
                currency={invoice.currency}
                onItemsChange={(items) => onUpdate({ items })}
                validationError={validationErrors.items}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Totals Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-modern overflow-hidden"
        >
          <div 
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary transition-colors"
            onClick={() => toggleSection('totals')}
          >
            <div className="flex items-center space-x-3">
              <Calculator className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Invoice Total</h3>
              <span className="text-lg font-bold text-primary">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: invoice.currency
                }).format(invoice.totals.total)}
              </span>
              {validationErrors.total && (
                <AlertCircle className="w-4 h-4 text-destructive" />
              )}
            </div>
          </div>
          
          {expandedSections.totals && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 pt-0 border-t border-border"
            >
              <TotalsEditor
                totals={invoice.totals}
                currency={invoice.currency}
                onTotalsChange={(totals) => onUpdate({ totals })}
                validationError={validationErrors.total}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Additional Details Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-modern overflow-hidden"
        >
          <div 
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary transition-colors"
            onClick={() => toggleSection('details')}
          >
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Additional Details</h3>
              {(invoice.notes || invoice.paymentInstructions) && (
                <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                  Added
                </span>
              )}
            </div>
          </div>
          
          {expandedSections.details && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 pt-0 border-t border-border"
            >
              <PaymentTermsEditor
                invoice={invoice}
                onUpdate={onUpdate}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Bottom Spacing */}
        <div className="h-20"></div>
      </div>
    </div>
  );
};
