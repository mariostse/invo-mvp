import express from 'express';
import { auth } from '../middleware/auth';
import { ReminderSchedulingService } from '../services/ReminderSchedulingService';
import { ReminderProcessingService } from '../services/ReminderProcessingService';
import EmailReminder from '../models/EmailReminder';
import ReminderSchedule from '../models/ReminderSchedule';
import Invoice from '../models/Invoice';
import { ReminderScheduleData } from '../types/reminder';

const router = express.Router();

/**
 * List user's reminder schedules
 * GET /api/reminders/schedules
 */
router.get('/schedules', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const schedules = await ReminderSchedule.findAll({
      where: { userId },
      order: [['isDefault', 'DESC'], ['createdAt', 'DESC']]
    });
    
    res.json({
      success: true,
      schedules
    });
  } catch (error) {
    console.error('Error getting reminder schedules:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve reminder schedules'
    });
  }
});

/**
 * Create new reminder schedule
 * POST /api/reminders/schedules
 */
router.post('/schedules', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const scheduleData: ReminderScheduleData = req.body;

    // Validate required fields
    if (!scheduleData.name || !scheduleData.beforeDueReminders || !scheduleData.afterDueReminders) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, beforeDueReminders, afterDueReminders'
      });
    }

    const schedule = await ReminderSchedulingService.createReminderSchedule(userId, scheduleData);
    
    res.status(201).json({
      success: true,
      schedule
    });
  } catch (error) {
    console.error('Error creating reminder schedule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create reminder schedule'
    });
  }
});

/**
 * Update reminder schedule
 * PUT /api/reminders/schedules/:id
 */
router.put('/schedules/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const updates = req.body;

    // Verify schedule belongs to user
    const existingSchedule = await ReminderSchedule.findOne({
      where: { id, userId }
    });

    if (!existingSchedule) {
      return res.status(404).json({
        success: false,
        error: 'Reminder schedule not found'
      });
    }

    const schedule = await ReminderSchedulingService.updateReminderSchedule(
      parseInt(id),
      updates
    );

    res.json({
      success: true,
      schedule
    });
  } catch (error) {
    console.error('Error updating reminder schedule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update reminder schedule'
    });
  }
});

/**
 * Delete reminder schedule
 * DELETE /api/reminders/schedules/:id
 */
router.delete('/schedules/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const schedule = await ReminderSchedule.findOne({
      where: { id, userId }
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: 'Reminder schedule not found'
      });
    }

    if (schedule.isDefault) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete default schedule'
      });
    }

    await schedule.destroy();

    res.json({
      success: true,
      message: 'Reminder schedule deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting reminder schedule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete reminder schedule'
    });
  }
});

/**
 * List reminders for an invoice
 * GET /api/invoices/:id/reminders
 */
router.get('/invoices/:id/reminders', auth, async (req, res) => {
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

    const reminders = await EmailReminder.findAll({
      where: { invoiceId: id },
      include: [
        { model: Invoice, as: 'invoice' },
        { model: Customer, as: 'customer' },
        { model: EmailTemplate, as: 'emailTemplate' }
      ],
      order: [['scheduledDate', 'ASC']]
    });

    res.json({
      success: true,
      reminders
    });
  } catch (error) {
    console.error('Error getting invoice reminders:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve invoice reminders'
    });
  }
});

/**
 * Cancel scheduled reminder
 * POST /api/reminders/cancel/:id
 */
router.post('/cancel/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const reminder = await EmailReminder.findOne({
      where: { id },
      include: [{ model: Invoice, as: 'invoice' }]
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        error: 'Reminder not found'
      });
    }

    // Verify reminder belongs to user
    if (reminder.invoice.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    await reminder.update({
      status: 'cancelled',
      failureReason: 'Manually cancelled by user'
    });

    res.json({
      success: true,
      message: 'Reminder cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling reminder:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel reminder'
    });
  }
});

/**
 * Get reminder effectiveness analytics
 * GET /api/reminders/analytics
 */
router.get('/analytics', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { days = 30 } = req.query;

    const analytics = await ReminderSchedulingService.getReminderEffectiveness(userId);

    res.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Error getting reminder analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve reminder analytics'
    });
  }
});

/**
 * Send test reminder
 * POST /api/reminders/test
 */
router.post('/test', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { customerId, scheduleId, reminderType = 'after_due' } = req.body;

    if (!customerId || !scheduleId) {
      return res.status(400).json({
        success: false,
        error: 'Customer ID and schedule ID are required'
      });
    }

    // Get schedule
    const schedule = await ReminderSchedule.findOne({
      where: { id: scheduleId, userId }
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: 'Reminder schedule not found'
      });
    }

    // Get customer
    const customer = await Customer.findOne({
      where: { id: customerId, userId }
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    // Create test reminder
    const testReminder = await EmailReminder.create({
      invoiceId: 0, // Test reminder
      customerId,
      userId,
      type: reminderType,
      daysOffset: 7,
      emailTemplateId: schedule.afterDueReminders[0]?.emailTemplateId || 1,
      scheduledDate: new Date(),
      status: 'scheduled',
      attemptCount: 0,
      opened: false,
      clicked: false
    });

    // Send test reminder immediately
    const success = await ReminderProcessingService.sendReminder(testReminder.id);

    if (success) {
      res.json({
        success: true,
        message: 'Test reminder sent successfully',
        reminderId: testReminder.id
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to send test reminder'
      });
    }
  } catch (error) {
    console.error('Error sending test reminder:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send test reminder'
    });
  }
});

/**
 * Preview reminder email
 * POST /api/reminders/preview
 */
router.post('/preview', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { customerId, scheduleId, reminderType = 'after_due', customMessage } = req.body;

    if (!customerId || !scheduleId) {
      return res.status(400).json({
        success: false,
        error: 'Customer ID and schedule ID are required'
      });
    }

    // Get schedule
    const schedule = await ReminderSchedule.findOne({
      where: { id: scheduleId, userId }
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: 'Reminder schedule not found'
      });
    }

    // Get customer
    const customer = await Customer.findOne({
      where: { id: customerId, userId }
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    // Create mock reminder for preview
    const mockReminder = {
      id: 0,
      type: reminderType,
      daysOffset: 7,
      attemptCount: 0,
      customMessage,
      invoice: {
        id: 0,
        invoiceNumber: 'PREVIEW-001',
        issueDate: new Date(),
        dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        totalAmount: 1000.00,
        currency: 'USD',
        totalPaid: 0,
        status: 'overdue',
        notes: 'Preview invoice for reminder testing',
        paymentLink: 'https://example.com/pay',
        invoiceItems: [
          {
            description: 'Sample Service',
            quantity: 1,
            unitPrice: 1000.00,
            total: 1000.00
          }
        ]
      },
      customer,
      emailTemplate: {
        id: 1,
        name: 'Payment Reminder',
        subject: 'Payment Reminder - Invoice {{invoice.invoiceNumber}}',
        htmlBody: '<p>This is a preview of the reminder email.</p>',
        textBody: 'This is a preview of the reminder email.'
      }
    };

    // Generate preview content
    const previewResult = await ReminderProcessingService['generateReminderEmail'](mockReminder as any);

    if (previewResult.success) {
      res.json({
        success: true,
        preview: {
          subject: previewResult.subject,
          templateData: previewResult.templateData,
          fromEmail: previewResult.fromEmail
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: previewResult.error || 'Failed to generate preview'
      });
    }
  } catch (error) {
    console.error('Error generating reminder preview:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate reminder preview'
    });
  }
});

/**
 * Manually trigger reminder processing
 * POST /api/reminders/process
 */
router.post('/process', auth, async (req, res) => {
  try {
    const { type = 'due' } = req.body;
    let result;

    switch (type) {
      case 'due':
        result = await ReminderProcessingService.processDueReminders();
        break;
      case 'retry':
        result = await ReminderProcessingService.retryFailedReminders();
        break;
      case 'escalations':
        result = await ReminderProcessingService.processEscalations();
        break;
      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid processing type. Use: due, retry, or escalations'
        });
    }

    res.json({
      success: true,
      message: `Processing complete: ${type}`,
      result
    });
  } catch (error) {
    console.error('Error processing reminders:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process reminders'
    });
  }
});

/**
 * Get reminder statistics
 * GET /api/reminders/stats
 */
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate } = req.query;

    let whereClause: any = { userId };
    
    if (startDate && endDate) {
      whereClause.createdAt = {
        [require('sequelize').Op.between]: [new Date(startDate as string), new Date(endDate as string)]
      };
    }

    const reminders = await EmailReminder.findAll({
      where: whereClause,
      include: [{ model: Invoice, as: 'invoice' }]
    });

    const stats = {
      total: reminders.length,
      scheduled: reminders.filter(r => r.status === 'scheduled').length,
      sent: reminders.filter(r => r.status === 'sent').length,
      failed: reminders.filter(r => r.status === 'failed').length,
      cancelled: reminders.filter(r => r.status === 'cancelled').length,
      opened: reminders.filter(r => r.opened).length,
      clicked: reminders.filter(r => r.clicked).length,
      byType: {
        before_due: reminders.filter(r => r.type === 'before_due').length,
        on_due: reminders.filter(r => r.type === 'on_due').length,
        after_due: reminders.filter(r => r.type === 'after_due').length,
        final_notice: reminders.filter(r => r.type === 'final_notice').length
      }
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error getting reminder stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve reminder statistics'
    });
  }
});

export default router;
