import express from 'express';
import { auth } from '../middleware/auth';
import { EmailService } from '../services/EmailService';
import EmailTemplate from '../models/EmailTemplate';
import EmailDelivery from '../models/EmailDelivery';
import Invoice from '../models/Invoice';
import Customer from '../models/Customer';
import CompanyProfile from '../models/CompanyProfile';
import { PDFGenerationService } from '../services/PDFGenerationService';
import { SendGridWebhook } from '../types/email';

const router = express.Router();

/**
 * Send invoice via email
 * POST /api/invoices/:id/send
 */
router.post('/invoices/:id/send', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { templateType = 'invoice', customMessage } = req.body;
    const userId = (req as any).user.id;

    // Get invoice with customer
    const invoice = await Invoice.findOne({
      where: { id, userId },
      include: [{ model: Customer, as: 'customer' }]
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    if (!invoice.customer) {
      return res.status(400).json({ error: 'Customer not found for this invoice' });
    }

    // Generate PDF
    const pdfService = new PDFGenerationService();
    const pdfBuffer = await pdfService.generatePDF(invoice, 'modern'); // Default template

    // Send email
    const result = await EmailService.sendInvoiceEmail(
      invoice,
      invoice.customer,
      pdfBuffer,
      templateType
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Invoice sent successfully',
        messageId: result.messageId,
        status: result.status
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error || 'Failed to send invoice'
      });
    }
  } catch (error) {
    console.error('Error sending invoice email:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send invoice email'
    });
  }
});

/**
 * List email templates
 * GET /api/email/templates
 */
router.get('/templates', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const templates = await EmailService.getEmailTemplates(userId);
    
    res.json({
      success: true,
      templates
    });
  } catch (error) {
    console.error('Error getting email templates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve email templates'
    });
  }
});

/**
 * Create custom email template
 * POST /api/email/templates
 */
router.post('/templates', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const {
      name,
      type,
      subject,
      htmlBody,
      textBody,
      availableVariables,
      isDefault = false
    } = req.body;

    // Validate required fields
    if (!name || !type || !subject || !htmlBody || !textBody) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // If setting as default, unset other defaults of same type
    if (isDefault) {
      await EmailTemplate.update(
        { isDefault: false },
        { where: { userId, type } }
      );
    }

    // Create template
    const template = await EmailTemplate.create({
      userId,
      name,
      type,
      subject,
      htmlBody,
      textBody,
      availableVariables: availableVariables || [],
      isDefault,
      isActive: true
    });

    res.status(201).json({
      success: true,
      template
    });
  } catch (error) {
    console.error('Error creating email template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create email template'
    });
  }
});

/**
 * Update email template
 * PUT /api/email/templates/:id
 */
router.put('/templates/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const updates = req.body;

    // Find template
    const template = await EmailTemplate.findOne({
      where: { id, userId }
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Template not found'
      });
    }

    // If setting as default, unset other defaults of same type
    if (updates.isDefault) {
      await EmailTemplate.update(
        { isDefault: false },
        { where: { userId, type: template.type, id: { [require('sequelize').Op.ne]: id } } }
      );
    }

    // Update template
    await template.update(updates);

    res.json({
      success: true,
      template
    });
  } catch (error) {
    console.error('Error updating email template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update email template'
    });
  }
});

/**
 * Delete email template
 * DELETE /api/email/templates/:id
 */
router.delete('/templates/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const template = await EmailTemplate.findOne({
      where: { id, userId }
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Template not found'
      });
    }

    if (template.isDefault) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete default template'
      });
    }

    await template.destroy();

    res.json({
      success: true,
      message: 'Template deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting email template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete email template'
    });
  }
});

/**
 * Get email delivery history for an invoice
 * GET /api/invoices/:id/email-history
 */
router.get('/invoices/:id/email-history', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    // Verify invoice belongs to user
    const invoice = await Invoice.findOne({
      where: { id, userId }
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }

    // Get delivery history
    const deliveries = await EmailDelivery.findAll({
      where: { invoiceId: id },
      order: [['sentAt', 'DESC']]
    });

    res.json({
      success: true,
      deliveries
    });
  } catch (error) {
    console.error('Error getting email history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve email history'
    });
  }
});

/**
 * SendGrid webhook handler
 * POST /api/email/webhook/sendgrid
 */
router.post('/webhook/sendgrid', async (req, res) => {
  try {
    const webhooks: SendGridWebhook[] = req.body;

    // Process each webhook event
    for (const webhook of webhooks) {
      await EmailService.processWebhook(webhook);
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Error processing SendGrid webhook:', error);
    res.status(500).send('Error processing webhook');
  }
});

/**
 * Send test email
 * POST /api/email/test
 */
router.post('/test', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { to, templateType = 'invoice' } = req.body;

    if (!to) {
      return res.status(400).json({
        success: false,
        error: 'Recipient email is required'
      });
    }

    // Get company profile
    const companyProfile = await CompanyProfile.findOne({
      where: { userId }
    });

    if (!companyProfile) {
      return res.status(400).json({
        success: false,
        error: 'Company profile not found'
      });
    }

    // Create test data
    const testData = {
      company: {
        name: companyProfile.name,
        email: companyProfile.email,
        phone: companyProfile.phone,
        website: companyProfile.website,
        logoUrl: companyProfile.logoUrl,
        addressLine1: companyProfile.addressLine1,
        addressLine2: companyProfile.addressLine2,
        city: companyProfile.city,
        state: companyProfile.state,
        postalCode: companyProfile.postalCode,
        country: companyProfile.country,
      },
      customer: {
        name: 'Test Customer',
        contactPerson: 'Test Contact',
        email: to,
        phone: '+1-555-0123',
        addressLine1: '123 Test Street',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
      },
      invoice: {
        invoiceNumber: 'TEST-001',
        issueDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        totalAmount: 99.99,
        currency: 'USD',
        paymentLink: 'https://example.com/pay',
        notes: 'This is a test invoice for testing email templates.',
        items: [
          {
            description: 'Test Service',
            quantity: 1,
            unitPrice: 99.99,
            total: 99.99
          }
        ],
      },
      customization: {
        primaryColor: companyProfile.primaryColor,
        secondaryColor: companyProfile.secondaryColor,
        fontFamily: companyProfile.fontFamily,
      }
    };

    // Get template
    const template = await EmailTemplate.findOne({
      where: { userId, type: templateType, isActive: true }
    });

    if (!template) {
      return res.status(400).json({
        success: false,
        error: `No active ${templateType} template found`
      });
    }

    // Compile email content
    const htmlBody = await EmailService.compileEmailTemplate(template.htmlBody, testData);
    const textBody = await EmailService.compileEmailTemplate(template.textBody, testData);

    // Send test email
    const result = await EmailService.sendEmail({
      to,
      subject: `[TEST] ${template.subject}`,
      templateName: template.name,
      templateData: {
        ...testData,
        htmlBody,
        textBody
      },
      from: companyProfile.email
    });

    if (result.success) {
      res.json({
        success: true,
        message: 'Test email sent successfully',
        messageId: result.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error || 'Failed to send test email'
      });
    }
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send test email'
    });
  }
});

/**
 * Get email analytics
 * GET /api/email/analytics
 */
router.get('/analytics', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { days = 30 } = req.query;

    const analytics = await EmailService.getEmailAnalytics(userId, parseInt(days as string));

    res.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Error getting email analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve email analytics'
    });
  }
});

/**
 * Get email delivery statistics
 * GET /api/email/stats
 */
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate } = req.query;

    let whereClause: any = {};
    
    if (startDate && endDate) {
      whereClause.sentAt = {
        [require('sequelize').Op.between]: [new Date(startDate as string), new Date(endDate as string)]
      };
    }

    const deliveries = await EmailDelivery.findAll({
      include: [{
        model: Invoice,
        where: { userId },
        attributes: []
      }],
      where: whereClause
    });

    const stats = {
      total: deliveries.length,
      sent: deliveries.filter(d => d.status === 'sent').length,
      delivered: deliveries.filter(d => d.status === 'delivered').length,
      opened: deliveries.filter(d => d.status === 'opened').length,
      clicked: deliveries.filter(d => d.status === 'clicked').length,
      bounced: deliveries.filter(d => d.status === 'bounced').length,
      failed: deliveries.filter(d => d.status === 'failed').length
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error getting email stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve email statistics'
    });
  }
});

export default router;
