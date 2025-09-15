import React, { useState } from 'react';
import InvoiceCustomizationPanel from '../components/InvoiceCustomizationPanel';
import { useInvoice } from '../contexts/InvoiceContext';
import { InvoiceLivePreview } from '../components/invoice-creator-v2/InvoiceLivePreview';
import Layout from '../components/NewLayout';

const TemplateCustomization: React.FC = () => {
  const { companySettings, formattedAddress } = useInvoice();
  
  // Invoice customization state
  const [customization, setCustomization] = useState({
    primaryColor: '#3B82F6',
    secondaryColor: '#6B7280',
    fontFamily: 'Inter',
    logoPosition: 'left',
    showLogo: true,
    showTaxNumber: true,
    showPaymentTerms: true,
    showNotes: true,
    showItemCodes: false,
    showCompanyAddress: true,
    showWebsite: true,
    showContactInfo: true
  });

  // Create base invoice template for preview
  const createBaseInvoice = () => {
    return {
      invoiceNumber: 'INV-2024-001',
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: 'draft' as const,
      client: {
        name: 'John Smith',
        email: 'john.smith@example.com',
        phone: '+1 (555) 123-4567',
        address: {
          street: '123 Business Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'United States'
        }
      },
      items: [
        {
          id: '1',
          description: 'Web Development Services',
          quantity: 40,
          rate: 75,
          amount: 3000
        },
        {
          id: '2',
          description: 'UI/UX Design',
          quantity: 20,
          rate: 100,
          amount: 2000
        },
        {
          id: '3',
          description: 'Project Management',
          quantity: 10,
          rate: 50,
          amount: 500
        }
      ],
      totals: {
        subtotal: 5500,
        taxRate: 10,
        taxAmount: 550,
        discountRate: 0,
        discountAmount: 0,
        total: 6050
      },
      paymentTerms: 30,
      currency: 'USD',
      paymentInstructions: 'Please pay within 30 days of invoice date.',
      notes: 'Thank you for your business!'
    };
  };

  const handleCustomizationChange = (newCustomization: any) => {
    setCustomization(newCustomization);
  };

  return (
    <Layout>
      <div className="min-h-screen flex flex-col">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Invoice Customization</h1>
              <p className="mt-2 text-muted-foreground">
                Customize your invoice design and layout
              </p>
            </div>
          </div>
        </div>

        {/* Split Screen Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Customization Controls */}
          <div>
            <InvoiceCustomizationPanel
              customization={customization}
              onChange={handleCustomizationChange}
            />
          </div>

          {/* Right Panel - Live Preview */}
          <div>
            <div className="bg-card rounded-lg shadow-sm border border-border p-6">
              <h3 className="text-lg font-medium text-foreground mb-4">Live Preview</h3>
              {companySettings ? (
                <div className="max-h-screen overflow-y-auto">
                  <InvoiceLivePreview
                    invoice={createBaseInvoice()}
                    companySettings={companySettings}
                    formattedAddress={formattedAddress}
                    customization={customization}
                  />
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📄</div>
                  <p className="text-muted-foreground">Loading company settings...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TemplateCustomization;
