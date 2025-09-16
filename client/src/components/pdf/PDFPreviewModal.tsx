import React, { useState, useEffect } from 'react';

interface Customization {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize: string;
  logoPosition: string;
  logoSize: string;
  showLogo: boolean;
  showTaxNumber: boolean;
  showPaymentTerms: boolean;
  showNotes: boolean;
  showItemCodes: boolean;
  showCompanyAddress: boolean;
  customFooterText: string;
  showWebsite: boolean;
  showContactInfo: boolean;
  watermarkText: string;
  watermarkOpacity: number;
}

interface PDFPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string;
  templateId: string;
  customization: Customization;
}

interface PreviewData {
  html: string;
  css: string;
  previewImage?: string;
}

const PDFPreviewModal: React.FC<PDFPreviewModalProps> = ({
  isOpen,
  onClose,
  invoiceId,
  templateId,
  customization
}) => {
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [activeTab, setActiveTab] = useState<'preview' | 'html' | 'css'>('preview');

  useEffect(() => {
    if (isOpen && templateId) {
      generatePreview();
    }
  }, [isOpen, templateId, customization]);

  const generatePreview = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call to generate preview
      // In real app, this would call the backend
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock preview data
      const mockPreviewData: PreviewData = {
        html: generateMockHTML(),
        css: generateMockCSS(),
        previewImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
      };

      setPreviewData(mockPreviewData);
    } catch (err) {
      setError('Failed to generate preview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateMockHTML = () => {
    return `
      <div class="invoice-preview" style="font-family: ${customization.fontFamily}; color: #333;">
        <div class="header" style="background: linear-gradient(135deg, ${customization.primaryColor}, ${customization.secondaryColor}); color: white; padding: 2rem; border-radius: 12px;">
          <h1 style="margin: 0; font-size: 2.5rem; font-weight: 300;">INVOICE</h1>
          <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">#INV-2024-001</p>
        </div>
        
        <div class="company-info" style="margin: 2rem 0; padding: 1.5rem; background: #f8fafc; border-radius: 8px;">
          <h2 style="color: ${customization.primaryColor}; margin-bottom: 1rem;">Your Company Name</h2>
          <p>123 Business Street<br>City, State 12345<br>Phone: (555) 123-4567</p>
        </div>
        
        <div class="customer-info" style="margin: 2rem 0; padding: 1.5rem; background: #f8fafc; border-radius: 8px;">
          <h3 style="color: ${customization.primaryColor}; margin-bottom: 1rem;">Bill To:</h3>
          <p><strong>John Doe</strong><br>Acme Corporation<br>456 Customer Ave<br>Client City, CS 67890</p>
        </div>
        
        <div class="line-items" style="margin: 2rem 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: ${customization.primaryColor}; color: white;">
                <th style="padding: 1rem; text-align: left;">Description</th>
                <th style="padding: 1rem; text-align: right;">Quantity</th>
                <th style="padding: 1rem; text-align: right;">Unit Price</th>
                <th style="padding: 1rem; text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem;">Web Development Services</td>
                <td style="padding: 1rem; text-align: right;">1</td>
                <td style="padding: 1rem; text-align: right;">$2,500.00</td>
                <td style="padding: 1rem; text-align: right;">$2,500.00</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem;">UI/UX Design</td>
                <td style="padding: 1rem; text-align: right;">1</td>
                <td style="padding: 1rem; text-align: right;">$1,500.00</td>
                <td style="padding: 1rem; text-align: right;">$1,500.00</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="totals" style="background: ${customization.primaryColor}; color: white; padding: 1.5rem; border-radius: 8px; text-align: right;">
          <div style="margin-bottom: 0.5rem;">Subtotal: $4,000.00</div>
          <div style="margin-bottom: 0.5rem;">Tax (8.5%): $340.00</div>
          <div style="font-size: 1.5rem; font-weight: 600; border-top: 2px solid rgba(255,255,255,0.3); padding-top: 1rem; margin-top: 1rem;">
            Total: $4,340.00
          </div>
        </div>
      </div>
    `;
  };

  const generateMockCSS = () => {
    return `
      .invoice-preview {
        max-width: 800px;
        margin: 0 auto;
        padding: 2rem;
        background: white;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        border-radius: 16px;
      }
      
      .header {
        margin-bottom: 2rem;
      }
      
      .company-info, .customer-info {
        margin-bottom: 1.5rem;
      }
      
      .line-items {
        margin: 2rem 0;
      }
      
      .totals {
        margin-top: 2rem;
      }
      
      table {
        width: 100%;
        border-collapse: collapse;
      }
      
      th, td {
        padding: 1rem;
        text-align: left;
      }
      
      th {
        font-weight: 600;
      }
      
      tbody tr:hover {
        background: #f1f5f9;
      }
    `;
  };

  const handleDownload = () => {
    // In real app, this would trigger PDF download
    console.log('Downloading PDF...');
  };

  const handleEmail = () => {
    // In real app, this would open email modal
    console.log('Opening email...');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  const handleResetZoom = () => {
    setZoom(100);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-7xl h-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">PDF Preview</h2>
            <p className="text-gray-600">Template: {templateId} • Invoice: {invoiceId}</p>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={handleZoomOut}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded transition-colors duration-200"
                disabled={zoom <= 50}
              >
                🔍-
              </button>
              <span className="px-2 text-sm font-medium text-gray-700 min-w-[60px] text-center">
                {zoom}%
              </span>
              <button
                onClick={handleZoomIn}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded transition-colors duration-200"
                disabled={zoom >= 200}
              >
                🔍+
              </button>
              <button
                onClick={handleResetZoom}
                className="px-3 py-1 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded transition-colors duration-200"
              >
                Reset
              </button>
            </div>

            {/* Action Buttons */}
            <button
              onClick={handleDownload}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              📥 Download
            </button>
            <button
              onClick={handleEmail}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              📧 Email
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors duration-200"
            >
              🖨️ Print
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 mx-6">
          {[
            { id: 'preview', name: 'Preview', icon: '👁️' },
            { id: 'html', name: 'HTML', icon: '🔧' },
            { id: 'css', name: 'CSS', icon: '🎨' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Generating preview...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-6xl mb-4">❌</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Preview Error</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={generatePreview}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : previewData ? (
            <div className="h-full overflow-auto">
              {activeTab === 'preview' && (
                <div 
                  className="bg-white border border-gray-200 rounded-lg shadow-sm"
                  style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                >
                  {previewData.previewImage ? (
                    <img
                      src={previewData.previewImage}
                      alt="Invoice Preview"
                      className="w-full h-auto"
                    />
                  ) : (
                    <div 
                      className="p-8"
                      dangerouslySetInnerHTML={{ __html: previewData.html }}
                      style={{ 
                        ...JSON.parse(previewData.css.replace(/[{}]/g, '')),
                        fontFamily: customization.fontFamily
                      }}
                    />
                  )}
                </div>
              )}

              {activeTab === 'html' && (
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto h-full">
                  <pre>{previewData.html}</pre>
                </div>
              )}

              {activeTab === 'css' && (
                <div className="bg-gray-900 text-blue-400 p-4 rounded-lg font-mono text-sm overflow-auto h-full">
                  <pre>{previewData.css}</pre>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>
              <span className="font-medium">Template:</span> {templateId} • 
              <span className="font-medium ml-2">Zoom:</span> {zoom}%
            </div>
            <div>
              <span className="font-medium">Last updated:</span> {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFPreviewModal;
