import express from 'express';
import PDFGenerationService from '../services/PDFGenerationService';
import { authMiddleware } from '../middleware/auth';
import { validateInvoiceAccess } from '../middleware/invoiceAccess';

const router = express.Router();

// Initialize PDF service
router.use(async (req, res, next) => {
  try {
    await PDFGenerationService.initialize();
    next();
  } catch (error) {
    console.error('Failed to initialize PDF service:', error);
    res.status(500).json({ error: 'PDF service unavailable' });
  }
});

// Get available templates
router.get('/templates', authMiddleware, async (req, res) => {
  try {
    const templates = await PDFGenerationService.getAvailableTemplates();
    res.json({ success: true, templates });
  } catch (error) {
    console.error('Failed to get templates:', error);
    res.status(500).json({ error: 'Failed to retrieve templates' });
  }
});

// Generate PDF invoice
router.post('/generate', authMiddleware, validateInvoiceAccess, async (req, res) => {
  try {
    const { templateName, customization, format, quality, includeWatermark } = req.body;
    
    // Validate required fields
    if (!templateName) {
      return res.status(400).json({ error: 'Template name is required' });
    }

    // Get invoice data from request (populated by validateInvoiceAccess)
    const invoice = req.invoice;
    const customer = req.customer;
    
    if (!invoice || !customer) {
      return res.status(400).json({ error: 'Invoice and customer data required' });
    }

    // Prepare company profile (you might want to get this from user settings)
    const companyProfile = {
      name: req.user?.companyName || 'Your Company',
      address: '123 Business Street',
      city: 'Business City',
      state: 'BC',
      postalCode: '12345',
      country: 'USA',
      phone: '(555) 123-4567',
      email: req.user?.email || 'info@company.com',
      website: 'www.company.com',
      logoUrl: undefined,
      taxNumber: undefined,
      paymentTerms: 'Net 30'
    };

    // Prepare line items
    const lineItems = invoice.lineItems || [];

    // Calculate totals
    const subtotal = lineItems.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
    const discountAmount = invoice.discountAmount || 0;
    const taxAmount = invoice.taxAmount || 0;
    const totalAmount = invoice.totalAmount || 0;

    const calculations = {
      subtotal,
      discountAmount,
      discountPercentage: discountAmount > 0 ? (discountAmount / subtotal) * 100 : 0,
      taxAmount,
      taxPercentage: taxAmount > 0 ? (taxAmount / subtotal) * 100 : 0,
      totalAmount,
      amountPaid: invoice.amountPaid || 0,
      amountDue: invoice.amountDue || totalAmount
    };

    const pdfOptions = {
      templateName,
      data: {
        invoice,
        customer,
        company: companyProfile,
        lineItems,
        calculations
      },
      customization,
      format: format || 'A4',
      quality: quality || 'standard',
      includeWatermark: includeWatermark || false
    };

    const result = await PDFGenerationService.generateInvoicePDF(pdfOptions);

    if (result.success && result.pdfBuffer) {
      // Set response headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
      res.setHeader('Content-Length', result.metadata?.size || result.pdfBuffer.length);
      
      res.send(result.pdfBuffer);
    } else {
      res.status(500).json({ error: result.error || 'PDF generation failed' });
    }

  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Get HTML preview
router.post('/preview', authMiddleware, validateInvoiceAccess, async (req, res) => {
  try {
    const { templateName, customization } = req.body;
    
    if (!templateName) {
      return res.status(400).json({ error: 'Template name is required' });
    }

    const invoice = req.invoice;
    const customer = req.customer;
    
    if (!invoice || !customer) {
      return res.status(400).json({ error: 'Invoice and customer data required' });
    }

    // Prepare company profile (same as above)
    const companyProfile = {
      name: req.user?.companyName || 'Your Company',
      address: '123 Business Street',
      city: 'Business City',
      state: 'BC',
      postalCode: '12345',
      country: 'USA',
      phone: '(555) 123-4567',
      email: req.user?.email || 'info@company.com',
      website: 'www.company.com',
      logoUrl: undefined,
      taxNumber: undefined,
      paymentTerms: 'Net 30'
    };

    const lineItems = invoice.lineItems || [];
    const subtotal = lineItems.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
    const discountAmount = invoice.discountAmount || 0;
    const taxAmount = invoice.taxAmount || 0;
    const totalAmount = invoice.totalAmount || 0;

    const calculations = {
      subtotal,
      discountAmount,
      discountPercentage: discountAmount > 0 ? (discountAmount / subtotal) * 100 : 0,
      taxAmount,
      taxPercentage: taxAmount > 0 ? (taxAmount / subtotal) * 100 : 0,
      totalAmount,
      amountPaid: invoice.amountPaid || 0,
      amountDue: invoice.amountDue || totalAmount
    };

    const previewOptions = {
      templateName,
      data: {
        invoice,
        customer,
        company: companyProfile,
        lineItems,
        calculations
      },
      customization
    };

    const html = await PDFGenerationService.getHTMLPreview(previewOptions);
    
    res.json({ success: true, html });

  } catch (error) {
    console.error('HTML preview error:', error);
    res.status(500).json({ error: 'Failed to generate HTML preview' });
  }
});

// Save custom template
router.post('/templates', authMiddleware, async (req, res) => {
  try {
    const { name, html, css, metadata } = req.body;
    
    if (!name || !html || !css) {
      return res.status(400).json({ error: 'Name, HTML, and CSS are required' });
    }

    await PDFGenerationService.saveCustomTemplate(name, html, css, metadata);
    
    res.json({ success: true, message: 'Template saved successfully' });

  } catch (error) {
    console.error('Template save error:', error);
    res.status(500).json({ error: 'Failed to save template' });
  }
});

// Delete custom template
router.delete('/templates/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    await PDFGenerationService.deleteCustomTemplate(id);
    
    res.json({ success: true, message: 'Template deleted successfully' });

  } catch (error) {
    console.error('Template delete error:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

export default router;
