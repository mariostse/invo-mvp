const express = require('express');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const { sendInvoiceEmail, sendReminderEmail } = require('../services/emailService');
const { 
  triggerManualReminder, 
  getReminderStats, 
  updateCompanyInfo, 
  updateReminderSchedules,
  healthCheck 
} = require('../services/reminderService');
const { Invoice, Customer } = require('../models');

const router = express.Router();

// NOTE: Auth temporarily disabled for live preview
// router.use(passport.authenticate('jwt', { session: false }));

// GET /api/email/reminders/stats - Get reminder statistics
router.get('/reminders/stats', async (req, res) => {
  try {
    const stats = getReminderStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting reminder stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// GET /api/email/reminders/health - Health check for reminder service
router.get('/reminders/health', async (req, res) => {
  try {
    const health = healthCheck();
    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    console.error('Error checking reminder health:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// POST /api/email/send-invoice - Send invoice email
router.post('/send-invoice', [
  body('invoiceId').isInt().withMessage('Invoice ID must be a valid integer'),
  body('companyInfo.name').optional().isString().withMessage('Company name must be a string'),
  body('companyInfo.address').optional().isString().withMessage('Company address must be a string'),
  body('companyInfo.email').optional().isEmail().withMessage('Company email must be valid'),
  body('companyInfo.phone').optional().isString().withMessage('Company phone must be a string')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { invoiceId, companyInfo = {} } = req.body;

    // Fetch invoice with customer and line items
    const invoice = await Invoice.findByPk(invoiceId, {
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'email', 'address', 'paymentTerms']
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status !== 'Draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft invoices can be sent'
      });
    }

    // Send invoice email
    const emailSent = await sendInvoiceEmail(invoice, invoice.customer, companyInfo);

    if (emailSent) {
      // Update invoice status to 'Sent'
      await invoice.update({ status: 'Sent' });

      res.json({
        success: true,
        message: 'Invoice email sent successfully',
        data: {
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          customerEmail: invoice.customer.email,
          status: 'Sent'
        }
      });
    } else {
      throw new Error('Failed to send invoice email');
    }
  } catch (error) {
    console.error('Error sending invoice email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send invoice email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// POST /api/email/send-reminder - Send manual reminder email
router.post('/send-reminder', [
  body('invoiceId').isInt().withMessage('Invoice ID must be a valid integer'),
  body('reminderType').isIn(['due_soon', 'due_today', 'overdue']).withMessage('Invalid reminder type'),
  body('companyInfo.name').optional().isString().withMessage('Company name must be a string'),
  body('companyInfo.address').optional().isString().withMessage('Company address must be a string'),
  body('companyInfo.email').optional().isEmail().withMessage('Company email must be valid'),
  body('companyInfo.phone').optional().isString().withMessage('Company phone must be a string')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { invoiceId, reminderType, companyInfo = {} } = req.body;

    // Update company info if provided
    if (Object.keys(companyInfo).length > 0) {
      updateCompanyInfo(companyInfo);
    }

    // Trigger manual reminder
    const result = await triggerManualReminder(invoiceId, reminderType);

    if (result.success) {
      res.json({
        success: true,
        message: result.message,
        data: {
          invoiceId,
          reminderType,
          sentAt: new Date().toISOString()
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    console.error('Error sending reminder email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send reminder email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// PUT /api/email/company-info - Update company information
router.put('/company-info', [
  body('name').optional().isString().withMessage('Company name must be a string'),
  body('address').optional().isString().withMessage('Company address must be a string'),
  body('email').optional().isEmail().withMessage('Company email must be valid'),
  body('phone').optional().isString().withMessage('Company phone must be a string')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const companyInfo = req.body;

    // Update company information
    updateCompanyInfo(companyInfo);

    res.json({
      success: true,
      message: 'Company information updated successfully',
      data: companyInfo
    });
  } catch (error) {
    console.error('Error updating company info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update company information',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// PUT /api/email/reminder-schedules - Update reminder schedules
router.put('/reminder-schedules', [
  body('due_soon.cron').optional().isString().withMessage('Due soon cron must be a string'),
  body('due_soon.daysOffset').optional().isInt({ min: 0, max: 30 }).withMessage('Due soon days offset must be between 0 and 30'),
  body('due_today.cron').optional().isString().withMessage('Due today cron must be a string'),
  body('due_today.daysOffset').optional().isInt({ min: 0, max: 30 }).withMessage('Due today days offset must be between 0 and 30'),
  body('overdue.cron').optional().isString().withMessage('Overdue cron must be a string'),
  body('overdue.daysOffset').optional().isInt({ min: 0, max: 30 }).withMessage('Overdue days offset must be between 0 and 30')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const newSchedules = req.body;

    // Update reminder schedules
    updateReminderSchedules(newSchedules);

    res.json({
      success: true,
      message: 'Reminder schedules updated successfully',
      data: newSchedules
    });
  } catch (error) {
    console.error('Error updating reminder schedules:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update reminder schedules',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// GET /api/email/test - Test email configuration
router.get('/test', async (req, res) => {
  try {
    // Test email configuration by sending a test email
    const testMailOptions = {
      from: `"Invo App" <${process.env.SMTP_USER || 'noreply@invo.com'}>`,
      to: process.env.SMTP_USER || 'noreply@invo.com',
      subject: 'Email Configuration Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb; text-align: center;">Email Configuration Test</h2>
          <p>Hello,</p>
          <p>This is a test email to verify that your email configuration is working correctly.</p>
          <p>If you received this email, your SMTP settings are properly configured.</p>
          <p>Test timestamp: ${new Date().toISOString()}</p>
          <p>Best regards,<br>The Invo Team</p>
        </div>
      `
    };

    // Import nodemailer transporter
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER || 'your-email@gmail.com',
        pass: process.env.SMTP_PASS || 'your-app-password'
      }
    });

    const info = await transporter.sendMail(testMailOptions);

    res.json({
      success: true,
      message: 'Test email sent successfully',
      data: {
        messageId: info.messageId,
        timestamp: new Date().toISOString(),
        smtpConfig: {
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          user: process.env.SMTP_USER
        }
      }
    });
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// GET /api/email/templates - Get available email templates
router.get('/templates', async (req, res) => {
  try {
    const templates = {
      invoice: {
        name: 'Invoice Email',
        description: 'Email sent when invoice is sent to customer',
        variables: ['invoiceNumber', 'customerName', 'amount', 'dueDate', 'notes'],
        subject: 'Invoice {invoiceNumber} from {companyName}',
        preview: 'Professional invoice email with PDF attachment'
      },
      reminder: {
        name: 'Payment Reminder',
        description: 'Email sent as payment reminder',
        variables: ['invoiceNumber', 'customerName', 'amount', 'dueDate', 'daysOverdue'],
        subject: 'Reminder: Invoice {invoiceNumber} due {dueDate}',
        preview: 'Friendly payment reminder email'
      },
      overdue: {
        name: 'Overdue Notice',
        description: 'Email sent for overdue invoices',
        variables: ['invoiceNumber', 'customerName', 'amount', 'dueDate', 'daysOverdue'],
        subject: 'Overdue: Invoice {invoiceNumber} payment required',
        preview: 'Urgent overdue payment notice'
      }
    };

    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    console.error('Error getting email templates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get email templates',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

module.exports = router;
