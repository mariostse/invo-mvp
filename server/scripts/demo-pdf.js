#!/usr/bin/env node

/**
 * Demo script for PDF Generation Service
 * This script demonstrates how to use the PDF service to generate invoices
 */

const PDFGenerationService = require('../services/PDFGenerationService');

// Sample data for demonstration
const sampleCompanyProfile = {
  name: 'Demo Company Inc.',
  address: '123 Business Street',
  city: 'Business City',
  state: 'BC',
  postalCode: '12345',
  country: 'USA',
  phone: '(555) 123-4567',
  email: 'info@democompany.com',
  website: 'www.democompany.com',
  logoUrl: undefined,
  taxNumber: 'TAX123456',
  paymentTerms: 'Net 30'
};

const sampleCustomer = {
  id: '1',
  companyName: 'Demo Customer Corp.',
  contactPerson: 'John Doe',
  billingAddressLine1: '456 Customer Avenue',
  billingCity: 'Customer City',
  billingState: 'CC',
  billingPostalCode: '67890',
  billingCountry: 'USA',
  paymentTerms: 30,
  creditLimit: 10000.00,
  taxExempt: false,
  notes: 'Demo customer for testing',
  tags: ['demo', 'customer'],
  userId: '1',
  createdAt: new Date(),
  updatedAt: new Date()
};

const sampleInvoice = {
  id: '1',
  invoiceNumber: 'INV-DEMO-001',
  issueDate: new Date('2024-01-15'),
  dueDate: new Date('2024-02-14'),
  status: 'draft',
  notes: 'Demo invoice for testing PDF generation',
  termsConditions: 'Payment due within 30 days. Late fees may apply.',
  totalAmount: 2750.00,
  subtotal: 2500.00,
  taxAmount: 187.50,
  discountAmount: 62.50,
  amountPaid: 0.00,
  amountDue: 2750.00,
  customerId: '1',
  userId: '1',
  createdAt: new Date(),
  updatedAt: new Date()
};

const sampleLineItems = [
  {
    id: '1',
    description: 'Web Development Services',
    quantity: 40,
    unitPrice: 50.00,
    lineTotal: 2000.00,
    taxAmount: 150.00,
    invoiceId: '1',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    description: 'UI/UX Design',
    quantity: 20,
    unitPrice: 25.00,
    lineTotal: 500.00,
    taxAmount: 37.50,
    invoiceId: '1',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleCalculations = {
  subtotal: 2500.00,
  discountAmount: 62.50,
  discountPercentage: 2.5,
  taxAmount: 187.50,
  taxPercentage: 7.5,
  totalAmount: 2750.00,
  amountPaid: 0.00,
  amountDue: 2750.00
};

async function runDemo() {
  console.log('🚀 Starting PDF Generation Service Demo...\n');

  try {
    // Initialize the service
    console.log('📋 Initializing PDF Generation Service...');
    await PDFGenerationService.initialize();
    console.log('✅ Service initialized successfully!\n');

    // Get available templates
    console.log('📚 Getting available templates...');
    const templates = await PDFGenerationService.getAvailableTemplates();
    console.log(`✅ Found ${templates.length} templates:`);
    templates.forEach(template => {
      console.log(`   - ${template.name} (${template.category})`);
    });
    console.log('');

    // Prepare invoice data
    const invoiceData = {
      invoice: sampleInvoice,
      customer: sampleCustomer,
      company: sampleCompanyProfile,
      lineItems: sampleLineItems,
      calculations: sampleCalculations
    };

    // Test each template
    for (const template of templates) {
      console.log(`🔄 Testing template: ${template.name}`);
      
      try {
        // Generate HTML preview
        console.log(`   📄 Generating HTML preview...`);
        const html = await PDFGenerationService.getHTMLPreview({
          templateName: template.id,
          data: invoiceData
        });
        console.log(`   ✅ HTML preview generated (${html.length} characters)`);

        // Generate PDF
        console.log(`   📄 Generating PDF...`);
        const result = await PDFGenerationService.generateInvoicePDF({
          templateName: template.id,
          data: invoiceData,
          format: 'A4',
          quality: 'standard',
          includeWatermark: true
        });

        if (result.success) {
          console.log(`   ✅ PDF generated successfully!`);
          console.log(`      Size: ${(result.metadata?.size || 0 / 1024).toFixed(2)} KB`);
          console.log(`      Generation time: ${result.metadata?.generationTime || 0}ms`);
          console.log(`      Template: ${result.metadata?.template}`);
          console.log(`      Quality: ${result.metadata?.quality}`);
        } else {
          console.log(`   ❌ PDF generation failed: ${result.error}`);
        }

      } catch (error) {
        console.log(`   ❌ Error with template ${template.name}: ${error.message}`);
      }
      
      console.log('');
    }

    // Test custom template creation
    console.log('🎨 Testing custom template creation...');
    try {
      await PDFGenerationService.saveCustomTemplate(
        'Demo Custom Template',
        '<html><body><h1>Custom Template</h1><p>This is a custom template for testing.</p></body></html>',
        'body { font-family: Arial, sans-serif; color: #333; } h1 { color: #0066cc; }',
        {
          description: 'A demo custom template',
          author: 'Demo User',
          category: 'custom'
        }
      );
      console.log('✅ Custom template created successfully!');

      // Get updated templates list
      const updatedTemplates = await PDFGenerationService.getAvailableTemplates();
      const customTemplate = updatedTemplates.find(t => t.name === 'Demo Custom Template');
      
      if (customTemplate) {
        console.log(`   Template ID: ${customTemplate.id}`);
        console.log(`   Category: ${customTemplate.category}`);
        console.log(`   Author: ${customTemplate.metadata.author}`);
        
        // Test the custom template
        const customResult = await PDFGenerationService.generateInvoicePDF({
          templateName: customTemplate.id,
          data: invoiceData,
          format: 'A4',
          quality: 'standard'
        });

        if (customResult.success) {
          console.log('   ✅ Custom template PDF generated successfully!');
        } else {
          console.log(`   ❌ Custom template PDF failed: ${customResult.error}`);
        }

        // Clean up - delete the custom template
        await PDFGenerationService.deleteCustomTemplate(customTemplate.id);
        console.log('   🗑️  Custom template deleted');
      }

    } catch (error) {
      console.log(`❌ Custom template test failed: ${error.message}`);
    }

    console.log('\n🎉 Demo completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   - PDF Generation Service initialized');
    console.log('   - Built-in templates loaded');
    console.log('   - HTML previews generated');
    console.log('   - PDFs generated for each template');
    console.log('   - Custom template creation tested');
    console.log('   - Service cleanup completed');

  } catch (error) {
    console.error('❌ Demo failed:', error);
    process.exit(1);
  } finally {
    // Clean up
    console.log('\n🧹 Cleaning up...');
    await PDFGenerationService.closeBrowser();
    console.log('✅ Browser closed');
    console.log('👋 Demo finished');
  }
}

// Run the demo
if (require.main === module) {
  runDemo().catch(console.error);
}

module.exports = { runDemo };
