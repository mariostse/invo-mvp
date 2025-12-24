import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Printer, 
  Download, 
  Eye, 
  EyeOff, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Maximize2,
  Minimize2,
  Palette,
  FileText,
  Building2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Percent,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button, Select, LoadingSpinner } from '../index';
// Local types instead of importing server types
type CustomerAttributes = {
  companyName?: string;
  contactPerson?: string;
  email: string;
  phone?: string;
  billingAddressLine1?: string;
  billingAddressLine2?: string;
  billingCity?: string;
  billingState?: string;
  billingPostalCode?: string;
  billingCountry?: string;
  paymentTerms?: number;
};

type InvoiceAttributes = {
  invoiceNumber?: string;
  issueDate?: Date | string;
  dueDate?: Date | string;
  referenceNumber?: string;
  status?: string;
  paymentStatus?: string;
  currency?: string;
};

interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  styles: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    headerStyle: 'modern' | 'classic' | 'minimal';
    layout: 'standard' | 'compact' | 'detailed';
  };
}

interface InvoiceData extends InvoiceAttributes {
  items: Array<{
    id: number;
    description: string;
    quantity: number;
    unitPrice: number;
    discountPercentage: number;
    taxPercentage: number;
    lineTotal: number;
    notes?: string;
  }>;
  terms?: string;
  notes?: string;
}

interface InvoicePreviewProps {
  invoice: InvoiceData;
  template?: InvoiceTemplate;
  customer?: CustomerAttributes;
}

// Mock templates
const mockTemplates: InvoiceTemplate[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, professional design with modern typography',
    preview: 'Modern',
    styles: {
      primaryColor: '#10b981',
      secondaryColor: '#059669',
      fontFamily: 'Inter',
      headerStyle: 'modern',
      layout: 'standard'
    }
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional business invoice layout',
    preview: 'Classic',
    styles: {
      primaryColor: '#374151',
      secondaryColor: '#6B7280',
      fontFamily: 'Georgia',
      headerStyle: 'classic',
      layout: 'standard'
    }
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple, clean design focusing on content',
    preview: 'Minimal',
    styles: {
      primaryColor: '#059669',
      secondaryColor: '#047857',
      fontFamily: 'Inter',
      headerStyle: 'minimal',
      layout: 'compact'
    }
  },
  {
    id: 'detailed',
    name: 'Detailed',
    description: 'Comprehensive layout with detailed information',
    preview: 'Detailed',
    styles: {
      primaryColor: '#7C3AED',
      secondaryColor: '#5B21B6',
      fontFamily: 'Inter',
      headerStyle: 'modern',
      layout: 'detailed'
    }
  }
];

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  invoice,
  template,
  customer
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplate>(template || mockTemplates[0]);
  const [scale, setScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState<'preview' | 'print'>('preview');
  
  const previewRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update template when prop changes
  useEffect(() => {
    if (template) setSelectedTemplate(template);
  }, [template]);

  // Handle scale changes
  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.5));
  const handleResetZoom = () => setScale(1);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  // Handle print
  const handlePrint = async () => {
    setIsPrinting(true);
    setPreviewMode('print');
    
    // Wait for layout to update
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      window.print();
    } catch (error) {
      console.error('Print failed:', error);
    } finally {
      setIsPrinting(false);
      setPreviewMode('preview');
    }
  };

  // Handle download
  const handleDownload = async () => {
    setIsGenerating(true);
    
    try {
      // TODO: Implement PDF generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate download
      const link = document.createElement('a');
      link.href = '#';
      link.download = `invoice-${invoice.invoiceNumber || 'draft'}.pdf`;
      link.click();
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Calculate totals with memoization and subtle change highlight
  const previousTotalRef = useRef<number>(0);
  const [flashTotal, setFlashTotal] = useState(false);

  const calculateTotals = () => {
    const totals = invoice.items?.reduce((acc, item) => {
      const subtotal = item.quantity * item.unitPrice;
      const discountAmount = subtotal * ((item.discountPercentage || 0) / 100);
      const amountAfterDiscount = subtotal - discountAmount;
      const taxAmount = amountAfterDiscount * ((item.taxPercentage || 0) / 100);
      const lineTotal = amountAfterDiscount + taxAmount;

      return {
        subtotal: acc.subtotal + subtotal,
        totalDiscount: acc.totalDiscount + discountAmount,
        totalTax: acc.totalTax + taxAmount,
        total: acc.total + lineTotal
      };
    }, { subtotal: 0, totalDiscount: 0, totalTax: 0, total: 0 }) || { subtotal: 0, totalDiscount: 0, totalTax: 0, total: 0 };
    return totals;
  };

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: invoice.currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Format date
  const formatDate = (date: Date | string): string => {
    if (!date) return '';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(dateObj);
  };

  // Get status color
  const getStatusColor = (status: string): string => {
    const colors = {
      draft: 'bg-muted text-muted-foreground',
      sent: 'bg-info text-info',
      viewed: 'bg-warning text-warning',
      paid: 'bg-success text-success',
      overdue: 'bg-destructive text-destructive',
      cancelled: 'bg-muted text-muted-foreground'
    };
    return colors[status as keyof typeof colors] || colors.draft;
  };

  // Get payment status color
  const getPaymentStatusColor = (status: string): string => {
    const colors = {
      unpaid: 'bg-destructive text-destructive',
      partially_paid: 'bg-warning text-warning',
      paid: 'bg-success text-success',
      refunded: 'bg-muted text-muted-foreground'
    };
    return colors[status as keyof typeof colors] || colors.unpaid;
  };

  const totals = calculateTotals();

  useEffect(() => {
    if (typeof totals.total === 'number' && totals.total !== previousTotalRef.current) {
      setFlashTotal(true);
      const t = setTimeout(() => setFlashTotal(false), 400);
      previousTotalRef.current = totals.total;
      return () => clearTimeout(t);
    }
  }, [totals.total]);

  return (
    <div 
      ref={containerRef}
      className={`bg-card border border-border rounded-lg overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50' : ''
      }`}
    >
      {/* Preview Header */}
      <div className="bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-medium text-gray-900">Invoice Preview</h3>
            
            {/* Template Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Template:</span>
              <Select
                value={selectedTemplate.id}
                onChange={(value) => {
                  const newTemplate = mockTemplates.find(t => t.id === value);
                  if (newTemplate) setSelectedTemplate(newTemplate);
                }}
                className="w-32 text-sm"
                options={mockTemplates.map(template => ({
                  value: template.id,
                  label: template.name
                }))}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-1 bg-muted rounded-lg p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomOut}
                disabled={scale <= 0.5}
                className="p-1 h-8 w-8"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-xs text-gray-600 w-12 text-center">
                {Math.round(scale * 100)}%
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomIn}
                disabled={scale >= 2}
                className="p-1 h-8 w-8"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetZoom}
                className="p-1 h-8 w-8"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            {/* View Options */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2 ${showGrid ? 'bg-secondary text-primary' : ''}`}
            >
              <Palette className="w-4 h-4" />
            </Button>

            {/* Fullscreen Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFullscreen}
              className="p-2"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>

            {/* Actions */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={isGenerating}
              className="flex items-center space-x-2"
            >
              {isGenerating ? (
                <LoadingSpinner size="sm" variant="primary" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>Download</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex items-center space-x-2"
            >
              {isPrinting ? (
                <LoadingSpinner size="sm" variant="default" />
              ) : (
                <Printer className="w-4 h-4" />
              )}
              <span>Print</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Preview Container */}
      <div className="flex-1 overflow-auto p-4">
        <div className="flex justify-center">
          <div
            ref={previewRef}
            className={`bg-card shadow-lg ${
              previewMode === 'print' ? 'shadow-none' : ''
            }`}
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top center',
              width: selectedTemplate.styles.layout === 'compact' ? '600px' : 
                     selectedTemplate.styles.layout === 'detailed' ? '800px' : '700px',
              minHeight: selectedTemplate.styles.layout === 'compact' ? '800px' : 
                        selectedTemplate.styles.layout === 'detailed' ? '1000px' : '900px'
            }}
          >
            {/* Invoice Content */}
            <div 
              style={{ 
                fontFamily: selectedTemplate.styles.fontFamily ? `'${selectedTemplate.styles.fontFamily}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` : "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                lineHeight: 1.6,
                color: '#1f2937',
                background: '#ffffff',
                padding: '2rem',
                maxWidth: '210mm', // A4 width
                margin: '0 auto'
              }}
            >
              {/* Modern Header Section - EXACT PDF Template Match */}
              {selectedTemplate.styles.headerStyle === 'modern' ? (
                <div 
                  className="text-white rounded-xl mb-8"
                  style={{ 
                    background: `linear-gradient(135deg, ${selectedTemplate.styles.primaryColor}, ${selectedTemplate.styles.secondaryColor})`,
                    padding: '2rem',
                    borderRadius: '16px',
                    boxShadow: '0 10px 25px rgba(16, 185, 129, 0.15)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      {/* Modern Logo Circle - Exact PDF Match */}
                      <div 
                        style={{
                          width: '84px',
                          height: '84px',
                          background: 'rgba(255, 255, 255, 0.15)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '2rem',
                          fontWeight: 'bold',
                          color: 'white',
                          border: '2px solid rgba(255,255,255,0.2)'
                        }}
                      >
                        YC
                      </div>
                      <div>
                        <h1 style={{ margin: 0, fontSize: '2.25rem', fontWeight: 300 }}>Your Company Name</h1>
                        <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
                          123 Business St<br />
                          City, State 12345<br />
                          +1-555-0123 • info@yourcompany.com
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <h1 style={{ fontSize: '3rem', fontWeight: 300, margin: 0, textAlign: 'right' }}>INVOICE</h1>
                      <p style={{ fontSize: '1.2rem', opacity: 0.9, textAlign: 'right', marginTop: '0.5rem' }}>#{invoice.invoiceNumber || 'DRAFT'}</p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Classic/Minimal Header */
                <div className={`mb-8 ${
                  selectedTemplate.styles.headerStyle === 'minimal' ? 'text-left' : 'text-left'
                }`}>
                  <div className={`mb-4 ${
                    selectedTemplate.styles.headerStyle === 'minimal' ? 'text-left' : 'text-left'
                  }`}>
                    <h1 
                      className="text-3xl font-bold"
                      style={{ color: selectedTemplate.styles.primaryColor }}
                    >
                      Your Company Name
                    </h1>
                    {selectedTemplate.styles.headerStyle !== 'minimal' && (
                      <p className="text-gray-600 mt-1">Professional Invoicing Solutions</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h2 
                        className="text-2xl font-semibold mb-2"
                        style={{ color: selectedTemplate.styles.primaryColor }}
                      >
                        INVOICE
                      </h2>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Invoice #:</span>
                          <span className="font-medium">{invoice.invoiceNumber || 'DRAFT'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Date:</span>
                          <span>{formatDate(invoice.issueDate || new Date())}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Due Date:</span>
                          <span>{formatDate(invoice.dueDate || new Date())}</span>
                        </div>
                        {invoice.referenceNumber && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Reference:</span>
                            <span>{invoice.referenceNumber}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex flex-wrap gap-2 justify-end">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status || 'draft')}`}>
                          {invoice.status || 'draft'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(invoice.paymentStatus || 'unpaid')}`}>
                          {invoice.paymentStatus || 'unpaid'}
                        </span>
                      </div>
                      
                      <div className="mt-4 text-right text-sm text-gray-600">
                        <p>Amount Due:</p>
                        <p 
                          className="text-2xl font-bold"
                          style={{ color: selectedTemplate.styles.primaryColor }}
                        >
                          {formatCurrency(totals.total)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Invoice Details Section - EXACT PDF Template Match */}
              <div 
                style={{
                  background: '#ffffff',
                  padding: '1.5rem',
                  borderRadius: '16px',
                  marginBottom: '1.5rem',
                  border: '1px solid #d1fae5',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.06)'
                }}
              >
                <h2 
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: selectedTemplate.styles.primaryColor,
                    marginBottom: '1rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  Invoice Details
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div>
                    <h3 style={{ color: selectedTemplate.styles.primaryColor, marginBottom: '1rem' }}>Bill To:</h3>
                    <p style={{ margin: '0.5rem 0' }}>
                      <strong>{customer?.companyName || customer?.contactPerson || 'Customer Name'}</strong><br />
                      {customer?.companyName && customer?.contactPerson && <>{customer.contactPerson}<br /></>}
                      {customer?.billingAddressLine1 || '123 Customer St'}<br />
                      {[customer?.billingCity || 'City', customer?.billingState || 'State', customer?.billingPostalCode || '12345']
                        .filter(Boolean).join(', ')}<br />
                      {customer?.billingCountry && <>{customer.billingCountry}</>}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Issue Date:</strong> {formatDate(invoice.issueDate || new Date())}
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Due Date:</strong> {formatDate(invoice.dueDate || new Date())}
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Payment Terms:</strong> Net 30
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Status:</strong> 
                      <span 
                        style={{
                          background: invoice.status === 'paid' ? '#10b981' : 
                                     invoice.status === 'overdue' ? '#ef4444' : '#f59e0b',
                          color: 'white',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.875rem',
                          textTransform: 'uppercase',
                          marginLeft: '0.5rem'
                        }}
                      >
                        {invoice.status || 'draft'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Line Items Section - EXACT PDF Template Match */}
              {invoice.items && invoice.items.length > 0 ? (
                <div 
                  style={{
                    background: '#ffffff',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    marginBottom: '1.5rem',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 12px rgba(16,185,129,0.06)'
                  }}
                >
                  <h2 
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      color: selectedTemplate.styles.primaryColor,
                      marginBottom: '1rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    Items & Services
                  </h2>
                  <table 
                    style={{
                      width: '100%',
                      borderCollapse: 'separate',
                      borderSpacing: 0,
                      margin: '1rem 0'
                    }}
                  >
                    <thead>
                      <tr>
                        <th 
                          style={{
                            background: `linear-gradient(135deg, ${selectedTemplate.styles.primaryColor}, ${selectedTemplate.styles.secondaryColor})`,
                            color: 'white',
                            padding: '1rem',
                            textAlign: 'left',
                            fontWeight: 500,
                            borderTopLeftRadius: '12px'
                          }}
                        >
                          #
                        </th>
                        <th 
                          style={{
                            background: `linear-gradient(135deg, ${selectedTemplate.styles.primaryColor}, ${selectedTemplate.styles.secondaryColor})`,
                            color: 'white',
                            padding: '1rem',
                            textAlign: 'left',
                            fontWeight: 500
                          }}
                        >
                          Description
                        </th>
                        <th 
                          style={{
                            background: `linear-gradient(135deg, ${selectedTemplate.styles.primaryColor}, ${selectedTemplate.styles.secondaryColor})`,
                            color: 'white',
                            padding: '1rem',
                            textAlign: 'left',
                            fontWeight: 500
                          }}
                        >
                          Quantity
                        </th>
                        <th 
                          style={{
                            background: `linear-gradient(135deg, ${selectedTemplate.styles.primaryColor}, ${selectedTemplate.styles.secondaryColor})`,
                            color: 'white',
                            padding: '1rem',
                            textAlign: 'left',
                            fontWeight: 500
                          }}
                        >
                          Unit Price
                        </th>
                        <th 
                          style={{
                            background: `linear-gradient(135deg, ${selectedTemplate.styles.primaryColor}, ${selectedTemplate.styles.secondaryColor})`,
                            color: 'white',
                            padding: '1rem',
                            textAlign: 'left',
                            fontWeight: 500,
                            borderTopRightRadius: '12px'
                          }}
                        >
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.items.map((item, index) => (
                        <tr key={item.id || index} style={{ background: index % 2 ? '#f0fdf4' : '#ffffff' }}>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {index + 1}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {item.description}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {item.quantity}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                            {formatCurrency(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mb-8 text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No line items added</p>
                </div>
              )}

              {/* Totals Section - EXACT PDF Template Match */}
              <div 
                style={{
                  background: '#ffffff',
                  color: '#111827',
                  padding: '1.5rem',
                  borderRadius: '16px',
                  marginTop: '2rem',
                  border: '1px solid #d1fae5',
                  boxShadow: '0 8px 25px rgba(16,185,129,0.08)',
                  position: 'relative'
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', background: `linear-gradient(90deg, ${selectedTemplate.styles.primaryColor}, #34d399)` }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Subtotal:</span>
                  <span>{formatCurrency(totals.subtotal)}</span>
                </div>
                
                {totals.totalDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Discount:</span>
                    <span>-{formatCurrency(totals.totalDiscount)}</span>
                  </div>
                )}
                
                {totals.totalTax > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Tax:</span>
                    <span>{formatCurrency(totals.totalTax)}</span>
                  </div>
                )}
                
                <div 
                  style={{ 
                    borderTop: '2px solid #e5e7eb', 
                    paddingTop: '1rem', 
                    marginTop: '1rem' 
                  }}
                >
                  <div 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      fontSize: '1.6rem',
                      fontWeight: 700,
                      color: selectedTemplate.styles.primaryColor
                    }}
                  >
                    <span>Total:</span>
                    <span className={flashTotal ? 'transition-colors duration-300 text-green-600' : ''}>{formatCurrency(totals.total)}</span>
                  </div>
                </div>
              </div>

              {/* Additional Information - EXACT PDF Template Match */}
              {invoice.notes && (
                <div 
                  style={{
                    background: '#f8fafc',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem'
                  }}
                >
                  <h2 
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      color: selectedTemplate.styles.primaryColor,
                      marginBottom: '1rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    Notes
                  </h2>
                  <p>{invoice.notes}</p>
                </div>
              )}
              
              {invoice.terms && (
                <div 
                  style={{
                    background: '#f8fafc',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem'
                  }}
                >
                  <h2 
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      color: selectedTemplate.styles.primaryColor,
                      marginBottom: '1rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    Terms & Conditions
                  </h2>
                  <p>{invoice.terms}</p>
                </div>
              )}

              {/* Footer - EXACT PDF Template Match */}
              <div 
                style={{
                  textAlign: 'center',
                  marginTop: '3rem',
                  padding: '2rem',
                  borderTop: '2px solid #e2e8f0',
                  color: '#64748b'
                }}
              >
                <p>Thank you for your business!</p>
                <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                  This invoice was generated electronically on {formatDate(new Date())}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-preview, #invoice-preview * {
            visibility: visible;
          }
          #invoice-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default InvoicePreview;
