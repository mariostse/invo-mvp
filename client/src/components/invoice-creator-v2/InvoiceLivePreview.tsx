import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Calendar, 
  DollarSign, 
  Mail, 
  Phone, 
  MapPin,
  FileText,
  CreditCard,
  Smartphone,
  Monitor
} from 'lucide-react';
import { Invoice } from '../../types/invoice';
import { CompanySettings } from '../../hooks/useCompanySettings';

interface InvoiceLivePreviewProps {
  invoice: Invoice;
  companySettings: CompanySettings;
  formattedAddress?: string;
  customization?: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    headerBackgroundColor: string;
    logoPosition: string;
    showLogo: boolean;
    showTaxNumber: boolean;
    showPaymentTerms: boolean;
    showNotes: boolean;
    showItemCodes: boolean;
    showCompanyAddress: boolean;
    showWebsite: boolean;
    showContactInfo: boolean;
  };
  uploadedLogo?: string | null;
}

export const InvoiceLivePreview: React.FC<InvoiceLivePreviewProps> = ({
  invoice,
  companySettings,
  formattedAddress,
  customization,
  uploadedLogo
}) => {
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [logoError, setLogoError] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: invoice.currency
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Apply customization styles
  const getCustomStyles = () => {
    if (!customization) return {};
    
    const fontFamily = customization.fontFamily 
      ? `"${customization.fontFamily}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      : '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    
    return {
      fontFamily: fontFamily,
      primaryColor: customization.primaryColor,
      secondaryColor: customization.secondaryColor,
      headerBackgroundColor: customization.headerBackgroundColor || '#FFFFFF',
    };
  };

  const customStyles = getCustomStyles();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-neutral-600 text-neutral-200';
      case 'sent': return 'bg-blue-600 text-blue-100';
      case 'paid': return 'bg-green-600 text-green-100';
      case 'overdue': return 'bg-red-600 text-red-100';
      default: return 'bg-neutral-600 text-neutral-200';
    }
  };

  const previewScale = previewMode === 'mobile' ? 'scale-75 origin-top' : 'scale-100';
  const previewWidth = previewMode === 'mobile' ? 'max-w-sm mx-auto' : 'max-w-4xl mx-auto';
  
  // A4 dimensions in pixels (at 96 DPI)
  const A4_WIDTH = 794; // 210mm at 96 DPI
  const A4_HEIGHT = 1123; // 297mm at 96 DPI
  
  // Calculate page breaks for items
  // No page breaks - all items in one continuous list

  return (
    <div className="h-full bg-card p-6 overflow-y-auto">
      {/* Load Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
      
      {/* Print styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            .no-break {
              page-break-inside: avoid;
            }
          }
        `
      }} />
      
      {/* Preview Controls */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Live Preview</h2>
        <div className="flex items-center space-x-2 bg-secondary rounded-lg p-1">
          <button
            onClick={() => setPreviewMode('desktop')}
            className={`p-2 rounded transition-colors ${
              previewMode === 'desktop'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Desktop Preview"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPreviewMode('mobile')}
            className={`p-2 rounded transition-colors ${
              previewMode === 'mobile'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Mobile Preview"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Invoice Preview */}
      <motion.div
        layout
        className={`${previewScale} transition-transform duration-300 flex justify-center`}
      >
        <div 
          id="invoice-preview"
          className="bg-white text-black shadow-2xl rounded-lg overflow-hidden"
          style={{ 
            fontFamily: customStyles.fontFamily || '"Inter", sans-serif',
            width: `${A4_WIDTH}px`,
            maxWidth: '100%'
          }}
        >
          {/* Invoice Header */}
          <div 
            className="p-6 border-b border-neutral-200"
            style={{ 
              backgroundColor: customStyles.headerBackgroundColor || '#FFFFFF',
              fontFamily: customStyles.fontFamily
            }}
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
              {/* Company Info */}
              <div className="flex items-start space-x-4">
                {customization?.showLogo !== false && (uploadedLogo || (companySettings.logo && !logoError)) ? (
                  <img
                    src={uploadedLogo || companySettings.logo}
                    alt={companySettings.companyName}
                    className="w-16 h-16 object-contain"
                    onError={() => {
                      console.log('Logo failed to load:', uploadedLogo || companySettings.logo);
                      setLogoError(true);
                    }}
                    onLoad={() => {
                      console.log('Logo loaded successfully:', uploadedLogo || companySettings.logo);
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 bg-[#96ff01] text-black rounded-lg flex items-center justify-center">
                    <Building2 className="w-8 h-8" />
                  </div>
                )}
                
                <div>
                  <h1 className="text-2xl font-bold text-neutral-800" style={{ fontFamily: customStyles.fontFamily }}>
                    {companySettings.companyName}
                  </h1>
                  {customization?.showCompanyAddress !== false && formattedAddress && (
                    <div className="text-sm text-neutral-600 mt-1 whitespace-pre-line" style={{ fontFamily: customStyles.fontFamily }}>
                      {formattedAddress}
                    </div>
                  )}
                  {companySettings.phone && (
                    <div className="text-sm text-neutral-600 mt-1" style={{ fontFamily: customStyles.fontFamily }}>
                      <Phone className="w-3 h-3 inline mr-1" />
                      {companySettings.phone}
                    </div>
                  )}
                  {companySettings.email && (
                    <div className="text-sm text-neutral-600 mt-1" style={{ fontFamily: customStyles.fontFamily }}>
                      <Mail className="w-3 h-3 inline mr-1" />
                      {companySettings.email}
                    </div>
                  )}
                </div>
              </div>

              {/* Invoice Details */}
              <div className="text-right lg:text-left">
                <h2 
                  className="text-4xl font-bold mb-4"
                  style={{ color: customStyles.primaryColor || '#3B82F6', fontFamily: customStyles.fontFamily }}
                >
                  INVOICE
                </h2>
                <div className="space-y-2">
                  <div>
                    <span 
                      className="text-sm"
                      style={{ color: customStyles.secondaryColor || '#6B7280', fontFamily: customStyles.fontFamily }}
                    >
                      Invoice Number:
                    </span>
                    <div className="font-mono text-lg font-semibold text-neutral-800" style={{ fontFamily: customStyles.fontFamily }}>
                      {invoice.invoiceNumber}
                    </div>
                  </div>
                  <div>
                    <span 
                      className="text-sm"
                      style={{ color: customStyles.secondaryColor || '#6B7280', fontFamily: customStyles.fontFamily }}
                    >
                      Status:
                    </span>
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(invoice.status)}`} style={{ fontFamily: customStyles.fontFamily }}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Dates and Client */}
          <div className="p-8 border-b border-neutral-200" style={{ fontFamily: customStyles.fontFamily }}>
            {/* Headers Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-1">
              <div>
                <h3 
                  className="text-sm mb-0"
                  style={{ color: customStyles.secondaryColor || '#6B7280', fontFamily: customStyles.fontFamily }}
                >
                  Bill To:
                </h3>
              </div>
              <div>
                <label 
                  className="text-sm mb-0 block"
                  style={{ color: customStyles.secondaryColor || '#6B7280' }}
                >
                  Issue Date:
                </label>
              </div>
            </div>

            {/* Content Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Bill To Content */}
              <div>
                {invoice.client ? (
                  <div className="space-y-2">
                    <div className="font-semibold text-neutral-800 text-sm">
                      {invoice.client.name}
                    </div>
                    {invoice.client.email && (
                      <div className="flex items-center space-x-2 text-neutral-600 text-xs">
                        <Mail className="w-3 h-3" />
                        <span>{invoice.client.email}</span>
                      </div>
                    )}
                    {invoice.client.phone && (
                      <div className="flex items-center space-x-2 text-neutral-600 text-xs">
                        <Phone className="w-3 h-3" />
                        <span>{invoice.client.phone}</span>
                      </div>
                    )}
                    {invoice.client.address && (
                      <div className="flex items-start space-x-2 text-neutral-600 text-xs">
                        <MapPin className="w-3 h-3 mt-0.5" />
                        <div className="whitespace-pre-line">
                          {[
                            invoice.client.address.street,
                            [invoice.client.address.city, invoice.client.address.state, invoice.client.address.zipCode].filter(Boolean).join(', '),
                            invoice.client.address.country
                          ].filter(Boolean).join('\n')}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-neutral-400 italic">No client selected</div>
                )}
              </div>

              {/* Invoice Dates Content */}
              <div>
                <div className="space-y-3">
                  <div>
                    <div className="font-semibold text-neutral-800 text-sm">
                      <Calendar className="w-3 h-3 inline mr-2" />
                      {formatDate(invoice.issueDate)}
                    </div>
                  </div>
                  <div>
                    <label 
                      className="text-xs"
                      style={{ color: customStyles.secondaryColor || '#6B7280' }}
                    >
                      Due Date:
                    </label>
                    <div className="font-semibold text-neutral-800 text-sm">
                      <Calendar className="w-3 h-3 inline mr-2" />
                      {formatDate(invoice.dueDate)}
                    </div>
                  </div>
                  {customization?.showPaymentTerms !== false && (
                  <div>
                    <label 
                        className="text-xs"
                      style={{ color: customStyles.secondaryColor || '#6B7280' }}
                    >
                      Payment Terms:
                    </label>
                      <div className="font-semibold text-neutral-800 text-sm">
                      {invoice.paymentTerms === 0 ? 'Due on receipt' : `Net ${invoice.paymentTerms} days`}
                    </div>
                  </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Items */}
          <div className="p-6 border-b border-neutral-200" style={{ fontFamily: customStyles.fontFamily }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-300">
                    <th className="text-left py-2 px-3 font-semibold text-neutral-800 text-xs">Description</th>
                    <th className="text-right py-2 px-3 font-semibold text-neutral-800 w-20 text-xs">Qty</th>
                    <th className="text-right py-2 px-3 font-semibold text-neutral-800 w-24 text-xs">Rate</th>
                    <th className="text-right py-2 px-3 font-semibold text-neutral-800 w-24 text-xs">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors"
                    >
                      <td className="py-2 px-3">
                        <div className="font-medium text-neutral-800 text-xs">
                          {item.description || <span className="italic text-neutral-400">No description</span>}
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-neutral-700 text-xs">
                        {item.quantity}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-neutral-700 text-xs">
                        {formatCurrency(item.rate)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-neutral-800 text-xs">
                        {formatCurrency(item.amount)}
                      </td>
                    </motion.tr>
                  ))}
                  
                  {invoice.items.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-neutral-400 italic">
                        No items added yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Invoice Totals */}
          <div className="p-6 bg-neutral-50 no-break" style={{ fontFamily: customStyles.fontFamily }}>
            <div className="flex justify-end">
              <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-neutral-600">Subtotal:</span>
                  <span className="font-mono font-semibold text-neutral-800">
                    {formatCurrency(invoice.totals.subtotal)}
                  </span>
                </div>
                
                {invoice.totals.discountRate > 0 && (
                  <div className="flex justify-between items-center text-red-600">
                    <span>Discount ({invoice.totals.discountRate}%):</span>
                    <span className="font-mono font-semibold">
                      -{formatCurrency(invoice.totals.discountAmount)}
                    </span>
                  </div>
                )}
                
                {invoice.totals.taxRate > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-600">Tax ({invoice.totals.taxRate}%):</span>
                    <span className="font-mono font-semibold text-neutral-800">
                      {formatCurrency(invoice.totals.taxAmount)}
                    </span>
                  </div>
                )}
                
                <div className="border-t border-neutral-300 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-semibold text-neutral-800">Total:</span>
                    <span className="text-2xl font-bold text-[#96ff01] font-mono">
                      {formatCurrency(invoice.totals.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes and Payment Instructions */}
          {((customization?.showNotes !== false && invoice.notes) || invoice.paymentInstructions) && (
            <div className="p-8 space-y-6" style={{ fontFamily: customStyles.fontFamily }}>
              {customization?.showNotes !== false && invoice.notes && (
                <div>
                  <h4 className="font-semibold text-neutral-800 mb-2 flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    Notes
                  </h4>
                  <div className="text-neutral-700 whitespace-pre-wrap bg-neutral-50 p-4 rounded-lg">
                    {invoice.notes}
                  </div>
                </div>
              )}
              
              {invoice.paymentInstructions && (
                <div>
                  <h4 className="font-semibold text-neutral-800 mb-2 flex items-center">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Payment Instructions
                  </h4>
                  <div className="text-neutral-700 whitespace-pre-wrap bg-neutral-50 p-4 rounded-lg">
                    {invoice.paymentInstructions}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="bg-neutral-800 text-white p-6 text-center" style={{ fontFamily: customStyles.fontFamily }}>
            <div className="text-sm">
              Thank you for your business!
            </div>
            {customization?.showWebsite !== false && companySettings.website && (
              <div className="text-xs text-neutral-300 mt-1">
                {companySettings.website}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
