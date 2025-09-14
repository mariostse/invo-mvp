import express from 'express';
import { InvoiceController } from '../controllers/InvoiceController';
import { PDFGenerationService } from '../services/PDFGenerationService';
import { InvoiceTemplateService } from '../services/InvoiceTemplateService';
import { authMiddleware } from '../middleware/auth';
import { validateInvoiceAccess } from '../middleware/invoiceAccess';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Invoice CRUD operations
router.get('/', InvoiceController.getInvoices);
router.post('/', InvoiceController.createInvoice);
router.get('/:id', validateInvoiceAccess, InvoiceController.getInvoice);
router.put('/:id', validateInvoiceAccess, InvoiceController.updateInvoice);
router.delete('/:id', validateInvoiceAccess, InvoiceController.deleteInvoice);

// PDF Generation Endpoints
router.get('/:id/preview', validateInvoiceAccess, async (req, res) => {
  try {
    const { id } = req.params;
    const { templateId, customizations } = req.query;
    
    // Get invoice and customer data
    const invoice = await InvoiceController.getInvoiceById(id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    // Get template and customizations
    const template = await InvoiceTemplateService.getTemplate(templateId as string);
    const customizationData = customizations ? JSON.parse(customizations as string) : {};
    
    // Generate HTML preview
    const htmlPreview = await InvoiceTemplateService.renderTemplate(
      invoice,
      template,
      customizationData
    );
    
    res.setHeader('Content-Type', 'text/html');
    res.send(htmlPreview);
  } catch (error) {
    console.error('Error generating invoice preview:', error);
    res.status(500).json({ error: 'Failed to generate preview' });
  }
});

router.get('/:id/pdf', validateInvoiceAccess, async (req, res) => {
  try {
    const { id } = req.params;
    const { templateId, customizations, paperSize } = req.query;
    
    // Get invoice and customer data
    const invoice = await InvoiceController.getInvoiceById(id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    // Get template and customizations
    const template = await InvoiceTemplateService.getTemplate(templateId as string);
    const customizationData = customizations ? JSON.parse(customizations as string) : {};
    
    // Generate PDF
    const pdfBuffer = await PDFGenerationService.generateInvoicePDF(
      invoice,
      invoice.customer,
      template,
      {
        customizations: customizationData,
        paperSize: paperSize as string || 'A4'
      }
    );
    
    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length.toString());
    
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

router.post('/:id/pdf/email', validateInvoiceAccess, async (req, res) => {
  try {
    const { id } = req.params;
    const { templateId, customizations, emailData } = req.body;
    
    // Get invoice and customer data
    const invoice = await InvoiceController.getInvoiceById(id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    // Get template and customizations
    const template = await InvoiceTemplateService.getTemplate(templateId);
    const customizationData = customizations || {};
    
    // Generate PDF
    const pdfBuffer = await PDFGenerationService.generateInvoicePDF(
      invoice,
      invoice.customer,
      template,
      { customizations: customizationData }
    );
    
    // Send email with PDF attachment
    await InvoiceController.sendInvoiceEmail(invoice, pdfBuffer, emailData);
    
    // Update invoice status to 'sent'
    await invoice.updateStatus('sent');
    
    res.json({ 
      message: 'Invoice sent successfully',
      invoiceId: id,
      status: 'sent'
    });
  } catch (error) {
    console.error('Error sending invoice email:', error);
    res.status(500).json({ error: 'Failed to send invoice email' });
  }
});

// Template management
router.get('/templates', InvoiceTemplateService.getAvailableTemplates);
router.get('/templates/:id', InvoiceTemplateService.getTemplate);
router.post('/templates', InvoiceTemplateService.createCustomTemplate);
router.put('/templates/:id', InvoiceTemplateService.updateCustomTemplate);
router.delete('/templates/:id', InvoiceTemplateService.deleteCustomTemplate);

export default router;
