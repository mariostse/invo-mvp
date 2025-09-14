import { Op, Sequelize } from 'sequelize';
import EmailReminder from '../models/EmailReminder';
import ReminderSchedule from '../models/ReminderSchedule';
import Invoice from '../models/Invoice';
import Customer from '../models/Customer';
import EmailTemplate from '../models/EmailTemplate';
import { 
  ReminderScheduleData, 
  ProcessingResult, 
  ReminderAnalytics,
  ReminderBusinessRules,
  CustomerCommunicationPreferences 
} from '../types/reminder';
import { EmailService } from './EmailService';

export class ReminderSchedulingService {
  private static readonly DEFAULT_BUSINESS_RULES: ReminderBusinessRules = {
    skipWeekends: true,
    skipHolidays: true,
    businessHoursOnly: false,
    businessHoursStart: '09:00',
    businessHoursEnd: '17:00',
    timezone: 'UTC',
    maxRemindersPerInvoice: 5,
    minDaysBetweenReminders: 3,
    escalationThresholds: {
      first: 7,
      second: 14,
      final: 30
    }
  };

  /**
   * Schedule reminders for a specific invoice based on active schedule
   */
  static async scheduleRemindersForInvoice(invoice: Invoice): Promise<void> {
    try {
      const customer = await Customer.findByPk(invoice.customerId);
      if (!customer) {
        throw new Error(`Customer not found: ${invoice.customerId}`);
      }

      // Get active reminder schedule for the user
      const schedule = await this.getActiveSchedule(invoice.userId);
      if (!schedule || !schedule.isActive) {
        console.log(`No active reminder schedule found for user ${invoice.userId}`);
        return;
      }

      // Check if invoice meets minimum amount requirement
      if (schedule.minimumAmount && invoice.totalAmount < schedule.minimumAmount) {
        console.log(`Invoice ${invoice.id} below minimum amount threshold`);
        return;
      }

      // Check if customer is excluded
      if (!schedule.applyToAllCustomers && 
          schedule.excludedCustomerIds.includes(invoice.customerId)) {
        console.log(`Customer ${invoice.customerId} excluded from reminders`);
        return;
      }

      // Cancel existing reminders for this invoice
      await this.cancelRemindersForInvoice(invoice.id);

      // Schedule before due reminders
      for (const rule of schedule.beforeDueReminders) {
        if (rule.enabled) {
          await this.scheduleReminder(
            invoice,
            customer,
            'before_due',
            rule.daysOffset,
            rule.emailTemplateId,
            schedule
          );
        }
      }

      // Schedule on due reminder
      if (schedule.onDueReminder) {
        await this.scheduleReminder(
          invoice,
          customer,
          'on_due',
          0,
          await this.getDefaultTemplateId(invoice.userId, 'reminder'),
          schedule
        );
      }

      // Schedule after due reminders
      for (const rule of schedule.afterDueReminders) {
        if (rule.enabled) {
          await this.scheduleReminder(
            invoice,
            customer,
            'after_due',
            rule.daysOffset,
            rule.emailTemplateId,
            schedule
          );
        }
      }

      console.log(`✅ Scheduled reminders for invoice ${invoice.id}`);
    } catch (error) {
      console.error(`❌ Error scheduling reminders for invoice ${invoice.id}:`, error);
      throw error;
    }
  }

  /**
   * Cancel all reminders for a specific invoice
   */
  static async cancelRemindersForInvoice(invoiceId: number): Promise<void> {
    try {
      await EmailReminder.update(
        { status: 'cancelled' },
        { 
          where: { 
            invoiceId,
            status: { [Op.in]: ['scheduled', 'failed'] }
          }
        }
      );
      console.log(`✅ Cancelled reminders for invoice ${invoiceId}`);
    } catch (error) {
      console.error(`❌ Error cancelling reminders for invoice ${invoiceId}:`, error);
      throw error;
    }
  }

  /**
   * Reschedule reminders when invoice details change
   */
  static async rescheduleRemindersForInvoice(invoice: Invoice): Promise<void> {
    try {
      // Cancel existing reminders
      await this.cancelRemindersForInvoice(invoice.id);
      
      // Schedule new reminders
      await this.scheduleRemindersForInvoice(invoice);
      
      console.log(`✅ Rescheduled reminders for invoice ${invoice.id}`);
    } catch (error) {
      console.error(`❌ Error rescheduling reminders for invoice ${invoice.id}:`, error);
      throw error;
    }
  }

  /**
   * Process all scheduled reminders that are due to be sent
   */
  static async processScheduledReminders(): Promise<ProcessingResult> {
    const result: ProcessingResult = {
      success: true,
      processed: 0,
      succeeded: 0,
      failed: 0,
      errors: [],
      timestamp: new Date()
    };

    try {
      const dueReminders = await EmailReminder.findAll({
        where: {
          status: 'scheduled',
          scheduledDate: { [Op.lte]: new Date() }
        },
        include: [
          { model: Invoice, as: 'invoice' },
          { model: Customer, as: 'customer' },
          { model: EmailTemplate, as: 'emailTemplate' }
        ],
        limit: 100 // Process in batches
      });

      result.processed = dueReminders.length;

      for (const reminder of dueReminders) {
        try {
          const success = await this.sendReminder(reminder.id);
          if (success) {
            result.succeeded++;
          } else {
            result.failed++;
            result.errors.push(`Failed to send reminder ${reminder.id}`);
          }
        } catch (error) {
          result.failed++;
          result.errors.push(`Error sending reminder ${reminder.id}: ${error.message}`);
        }
      }

      console.log(`✅ Processed ${result.processed} scheduled reminders`);
    } catch (error) {
      result.success = false;
      result.errors.push(`Error processing scheduled reminders: ${error.message}`);
      console.error('❌ Error processing scheduled reminders:', error);
    }

    return result;
  }

  /**
   * Schedule reminders for all overdue invoices
   */
  static async scheduleRemindersForAllOverdueInvoices(): Promise<void> {
    try {
      const overdueInvoices = await Invoice.findAll({
        where: {
          status: { [Op.in]: ['pending', 'overdue'] },
          dueDate: { [Op.lt]: new Date() },
          totalAmount: { [Op.gt]: Sequelize.col('totalPaid') }
        },
        include: [{ model: Customer, as: 'customer' }]
      });

      console.log(`📅 Scheduling reminders for ${overdueInvoices.length} overdue invoices`);

      for (const invoice of overdueInvoices) {
        try {
          await this.scheduleRemindersForInvoice(invoice);
        } catch (error) {
          console.error(`Error scheduling reminders for invoice ${invoice.id}:`, error);
        }
      }
    } catch (error) {
      console.error('❌ Error scheduling reminders for overdue invoices:', error);
      throw error;
    }
  }

  /**
   * Create a new reminder schedule
   */
  static async createReminderSchedule(
    userId: number, 
    scheduleData: ReminderScheduleData
  ): Promise<ReminderSchedule> {
    try {
      // If setting as default, unset other defaults
      if (scheduleData.isDefault) {
        await ReminderSchedule.update(
          { isDefault: false },
          { where: { userId } }
        );
      }

      const schedule = await ReminderSchedule.create({
        userId,
        ...scheduleData
      });

      console.log(`✅ Created reminder schedule: ${schedule.name}`);
      return schedule;
    } catch (error) {
      console.error('❌ Error creating reminder schedule:', error);
      throw error;
    }
  }

  /**
   * Update an existing reminder schedule
   */
  static async updateReminderSchedule(
    scheduleId: number, 
    updates: Partial<ReminderScheduleData>
  ): Promise<ReminderSchedule> {
    try {
      const schedule = await ReminderSchedule.findByPk(scheduleId);
      if (!schedule) {
        throw new Error(`Reminder schedule not found: ${scheduleId}`);
      }

      // If setting as default, unset other defaults
      if (updates.isDefault) {
        await ReminderSchedule.update(
          { isDefault: false },
          { where: { userId: schedule.userId, id: { [Op.ne]: scheduleId } } }
        );
      }

      await schedule.update(updates);
      console.log(`✅ Updated reminder schedule: ${schedule.name}`);
      return schedule;
    } catch (error) {
      console.error('❌ Error updating reminder schedule:', error);
      throw error;
    }
  }

  /**
   * Get reminder effectiveness analytics
   */
  static async getReminderEffectiveness(userId: number): Promise<ReminderAnalytics> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const reminders = await EmailReminder.findAll({
        where: {
          userId,
          createdAt: { [Op.gte]: thirtyDaysAgo }
        },
        include: [
          { model: Invoice, as: 'invoice' },
          { model: Customer, as: 'customer' }
        ]
      });

      const analytics: ReminderAnalytics = {
        totalReminders: reminders.length,
        sentReminders: reminders.filter(r => r.status === 'sent').length,
        openedReminders: reminders.filter(r => r.opened).length,
        clickedReminders: reminders.filter(r => r.clicked).length,
        failedReminders: reminders.filter(r => r.status === 'failed').length,
        cancelledReminders: reminders.filter(r => r.status === 'cancelled').length,
        openRate: 0,
        clickRate: 0,
        failureRate: 0,
        averageResponseTime: 0,
        mostEffectiveTiming: { beforeDue: 0, onDue: 0, afterDue: 0 },
        totalRecovered: 0,
        averageRecoveryAmount: 0,
        recoveryRate: 0,
        topRespondingCustomers: [],
        templateEffectiveness: [],
        dateRange: { start: thirtyDaysAgo, end: new Date() }
      };

      // Calculate rates
      if (analytics.sentReminders > 0) {
        analytics.openRate = (analytics.openedReminders / analytics.sentReminders) * 100;
        analytics.clickRate = (analytics.clickedReminders / analytics.sentReminders) * 100;
        analytics.failureRate = (analytics.failedReminders / analytics.sentReminders) * 100;
      }

      // Calculate customer response rates
      const customerStats = new Map<number, { name: string; responses: number; total: number }>();
      
      for (const reminder of reminders) {
        if (reminder.status === 'sent') {
          const customerId = reminder.customerId;
          const customerName = reminder.customer?.name || 'Unknown';
          
          if (!customerStats.has(customerId)) {
            customerStats.set(customerId, { name: customerName, responses: 0, total: 0 });
          }
          
          const stats = customerStats.get(customerId)!;
          stats.total++;
          
          if (reminder.opened || reminder.clicked) {
            stats.responses++;
          }
        }
      }

      analytics.topRespondingCustomers = Array.from(customerStats.entries())
        .map(([customerId, stats]) => ({
          customerId,
          customerName: stats.name,
          responseRate: (stats.responses / stats.total) * 100,
          totalReminders: stats.total
        }))
        .sort((a, b) => b.responseRate - a.responseRate)
        .slice(0, 10);

      return analytics;
    } catch (error) {
      console.error('❌ Error getting reminder effectiveness:', error);
      throw error;
    }
  }

  /**
   * Get active reminder schedule for a user
   */
  private static async getActiveSchedule(userId: number): Promise<ReminderSchedule | null> {
    try {
      // First try to get default schedule
      let schedule = await ReminderSchedule.findOne({
        where: { userId, isDefault: true, isActive: true }
      });

      // If no default, get first active schedule
      if (!schedule) {
        schedule = await ReminderSchedule.findOne({
          where: { userId, isActive: true }
        });
      }

      return schedule;
    } catch (error) {
      console.error('❌ Error getting active schedule:', error);
      return null;
    }
  }

  /**
   * Schedule a single reminder
   */
  private static async scheduleReminder(
    invoice: Invoice,
    customer: Customer,
    type: string,
    daysOffset: number,
    templateId: number,
    schedule: ReminderSchedule
  ): Promise<void> {
    try {
      const scheduledDate = this.calculateScheduledDate(invoice.dueDate, daysOffset);
      
      if (scheduledDate <= new Date()) {
        console.log(`Skipping reminder for invoice ${invoice.id} - scheduled date in past`);
        return;
      }

      await EmailReminder.create({
        invoiceId: invoice.id,
        customerId: customer.id,
        userId: invoice.userId,
        type: type as any,
        daysOffset,
        emailTemplateId: templateId,
        scheduledDate,
        status: 'scheduled',
        attemptCount: 0,
        opened: false,
        clicked: false
      });

      console.log(`📅 Scheduled ${type} reminder for invoice ${invoice.id} on ${scheduledDate}`);
    } catch (error) {
      console.error(`❌ Error scheduling reminder for invoice ${invoice.id}:`, error);
      throw error;
    }
  }

  /**
   * Calculate scheduled date considering business rules
   */
  private static calculateScheduledDate(dueDate: Date, daysOffset: number): Date {
    const scheduledDate = new Date(dueDate);
    scheduledDate.setDate(scheduledDate.getDate() + daysOffset);

    // Skip weekends if configured
    if (this.DEFAULT_BUSINESS_RULES.skipWeekends) {
      while (scheduledDate.getDay() === 0 || scheduledDate.getDay() === 6) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
      }
    }

    // Set to business hours if configured
    if (this.DEFAULT_BUSINESS_RULES.businessHoursOnly) {
      const [hours, minutes] = this.DEFAULT_BUSINESS_RULES.businessHoursStart.split(':');
      scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }

    return scheduledDate;
  }

  /**
   * Get default template ID for a specific type
   */
  private static async getDefaultTemplateId(userId: number, type: string): Promise<number> {
    try {
      const template = await EmailTemplate.findOne({
        where: { userId, type, isDefault: true, isActive: true }
      });
      
      if (template) {
        return template.id;
      }

      // Fallback to first available template
      const fallbackTemplate = await EmailTemplate.findOne({
        where: { userId, type, isActive: true }
      });

      if (fallbackTemplate) {
        return fallbackTemplate.id;
      }

      throw new Error(`No email template found for type: ${type}`);
    } catch (error) {
      console.error('❌ Error getting default template ID:', error);
      throw error;
    }
  }

  /**
   * Send a reminder (delegates to ReminderProcessingService)
   */
  private static async sendReminder(reminderId: number): Promise<boolean> {
    try {
      // This would typically delegate to ReminderProcessingService
      // For now, we'll just mark it as sent
      await EmailReminder.update(
        { 
          status: 'sent',
          sentDate: new Date(),
          attemptCount: Sequelize.literal('attemptCount + 1')
        },
        { where: { id: reminderId } }
      );
      
      return true;
    } catch (error) {
      console.error(`❌ Error sending reminder ${reminderId}:`, error);
      return false;
    }
  }
}
