import { Op, Sequelize } from 'sequelize';
import EmailReminder from '../models/EmailReminder';
import Invoice from '../models/Invoice';
import Customer from '../models/Customer';
import EmailTemplate from '../models/EmailTemplate';
import CompanyProfile from '../models/CompanyProfile';
import { EmailService } from './EmailService';
import { PDFGenerationService } from './PDFGenerationService';
import { 
  ProcessingResult, 
  ReminderProcessingOptions,
  ReminderPreferences,
  EscalationData,
  ReminderTemplateData
} from '../types/reminder';

export class ReminderProcessingService {
  private static readonly MAX_RETRY_ATTEMPTS = 3;
  private static readonly RETRY_DELAY_HOURS = 4;

  /**
   * Process all reminders due to be sent
   */
  static async processDueReminders(): Promise<ProcessingResult> {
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
        limit: 50 // Process in smaller batches
      });

      result.processed = dueReminders.length;
      console.log(`📧 Processing ${dueReminders.length} due reminders`);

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

      console.log(`✅ Processed ${result.processed} reminders: ${result.succeeded} succeeded, ${result.failed} failed`);
    } catch (error) {
      result.success = false;
      result.errors.push(`Error processing due reminders: ${error.message}`);
      console.error('❌ Error processing due reminders:', error);
    }

    return result;
  }

  /**
   * Send an individual reminder
   */
  static async sendReminder(reminderId: number): Promise<boolean> {
    try {
      const reminder = await EmailReminder.findByPk(reminderId, {
        include: [
          { model: Invoice, as: 'invoice' },
          { model: Customer, as: 'customer' },
          { model: EmailTemplate, as: 'emailTemplate' }
        ]
      });

      if (!reminder) {
        throw new Error(`Reminder not found: ${reminderId}`);
      }

      // Check if reminder should still be sent
      if (!this.shouldSendReminder(reminder)) {
        await this.cancelReminder(reminderId, 'Invoice no longer requires reminder');
        return true;
      }

      // Check customer preferences
      const preferences = await this.checkCustomerPreferences(reminder.customerId);
      if (preferences.optOut) {
        await this.cancelReminder(reminderId, 'Customer opted out of reminders');
        return true;
      }

      // Generate reminder email
      const emailResult = await this.generateReminderEmail(reminder);
      if (!emailResult.success) {
        throw new Error(emailResult.error);
      }

      // Send email via EmailService
      const emailServiceResult = await EmailService.sendEmail({
        to: reminder.customer.email,
        subject: emailResult.subject,
        templateName: reminder.emailTemplate.name,
        templateData: emailResult.templateData,
        from: emailResult.fromEmail
      });

      if (emailServiceResult.success) {
        // Update reminder status
        await reminder.update({
          status: 'sent',
          sentDate: new Date(),
          messageId: emailServiceResult.messageId,
          attemptCount: reminder.attemptCount + 1
        });

        console.log(`✅ Sent reminder ${reminderId} to ${reminder.customer.email}`);
        return true;
      } else {
        throw new Error(emailServiceResult.error || 'Failed to send email');
      }
    } catch (error) {
      console.error(`❌ Error sending reminder ${reminderId}:`, error);
      
      // Update reminder status to failed
      await EmailReminder.update(
        {
          status: 'failed',
          failureReason: error.message,
          attemptCount: Sequelize.literal('attemptCount + 1')
        },
        { where: { id: reminderId } }
      );

      return false;
    }
  }

  /**
   * Handle failures and retries
   */
  static async retryFailedReminders(): Promise<ProcessingResult> {
    const result: ProcessingResult = {
      success: true,
      processed: 0,
      succeeded: 0,
      failed: 0,
      errors: [],
      timestamp: new Date()
    };

    try {
      const retryDelay = new Date();
      retryDelay.setHours(retryDelay.getHours() - this.RETRY_DELAY_HOURS);

      const failedReminders = await EmailReminder.findAll({
        where: {
          status: 'failed',
          attemptCount: { [Op.lt]: this.MAX_RETRY_ATTEMPTS },
          updatedAt: { [Op.lte]: retryDelay }
        },
        limit: 25
      });

      result.processed = failedReminders.length;
      console.log(`🔄 Retrying ${failedReminders.length} failed reminders`);

      for (const reminder of failedReminders) {
        try {
          // Reset status to scheduled for retry
          await reminder.update({ status: 'scheduled' });
          
          const success = await this.sendReminder(reminder.id);
          if (success) {
            result.succeeded++;
          } else {
            result.failed++;
            result.errors.push(`Failed to retry reminder ${reminder.id}`);
          }
        } catch (error) {
          result.failed++;
          result.errors.push(`Error retrying reminder ${reminder.id}: ${error.message}`);
        }
      }

      console.log(`✅ Retry processing complete: ${result.succeeded} succeeded, ${result.failed} failed`);
    } catch (error) {
      result.success = false;
      result.errors.push(`Error processing retries: ${error.message}`);
      console.error('❌ Error processing retries:', error);
    }

    return result;
  }

  /**
   * Check customer preferences for reminders
   */
  static async checkCustomerPreferences(customerId: number): Promise<ReminderPreferences> {
    try {
      // This would typically query a customer preferences table
      // For now, return default preferences
      const preferences: ReminderPreferences = {
        customerId,
        emailFrequency: 'daily',
        preferredTime: '09:00',
        timezone: 'UTC',
        language: 'en',
        optOut: false
      };

      return preferences;
    } catch (error) {
      console.error(`❌ Error checking customer preferences for ${customerId}:`, error);
      // Return default preferences on error
      return {
        customerId,
        emailFrequency: 'daily',
        preferredTime: '09:00',
        timezone: 'UTC',
        language: 'en',
        optOut: false
      };
    }
  }

  /**
   * Process escalations for overdue invoices
   */
  static async processEscalations(): Promise<ProcessingResult> {
    const result: ProcessingResult = {
      success: true,
      processed: 0,
      succeeded: 0,
      failed: 0,
      errors: [],
      timestamp: new Date()
    };

    try {
      // Find invoices that need escalation
      const escalationInvoices = await this.findInvoicesNeedingEscalation();
      result.processed = escalationInvoices.length;

      console.log(`🚨 Processing ${escalationInvoices.length} escalations`);

      for (const escalationData of escalationInvoices) {
        try {
          const success = await this.sendEscalationEmail(escalationData);
          if (success) {
            result.succeeded++;
          } else {
            result.failed++;
            result.errors.push(`Failed to send escalation for invoice ${escalationData.invoiceId}`);
          }
        } catch (error) {
          result.failed++;
          result.errors.push(`Error sending escalation for invoice ${escalationData.invoiceId}: ${error.message}`);
        }
      }

      console.log(`✅ Escalation processing complete: ${result.succeeded} succeeded, ${result.failed} failed`);
    } catch (error) {
      result.success = false;
      result.errors.push(`Error processing escalations: ${error.message}`);
      console.error('❌ Error processing escalations:', error);
    }

    return result;
  }

  /**
   * Check if reminder should still be sent
   */
  private static shouldSendReminder(reminder: EmailReminder): boolean {
    const invoice = reminder.invoice;
    
    // Check if invoice is still pending/overdue
    if (invoice.status === 'paid' || invoice.status === 'cancelled' || invoice.status === 'refunded') {
      return false;
    }

    // Check if invoice has been paid
    if (invoice.totalPaid >= invoice.totalAmount) {
      return false;
    }

    // Check if customer has payment arrangements
    if (invoice.status === 'payment_arrangement') {
      return false;
    }

    return true;
  }

  /**
   * Cancel a reminder
   */
  private static async cancelReminder(reminderId: number, reason: string): Promise<void> {
    await EmailReminder.update(
      {
        status: 'cancelled',
        failureReason: reason
      },
      { where: { id: reminderId } }
    );
  }

  /**
   * Generate reminder email content
   */
  private static async generateReminderEmail(reminder: EmailReminder): Promise<{
    success: boolean;
    subject: string;
    templateData: any;
    fromEmail: string;
    error?: string;
  }> {
    try {
      const invoice = reminder.invoice;
      const customer = reminder.customer;
      const template = reminder.emailTemplate;

      // Get company profile
      const companyProfile = await CompanyProfile.findOne({
        where: { userId: reminder.userId }
      });

      if (!companyProfile) {
        throw new Error('Company profile not found');
      }

      // Calculate days overdue
      const daysOverdue = Math.max(0, Math.floor((new Date().getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24)));

      // Prepare template data
      const templateData: ReminderTemplateData = {
        company: {
          name: companyProfile.name,
          email: companyProfile.email,
          phone: companyProfile.phone,
          website: companyProfile.website,
          logoUrl: companyProfile.logoUrl,
          address: `${companyProfile.addressLine1}, ${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}`
        },
        customer: {
          name: customer.name,
          contactPerson: customer.contactPerson || customer.name,
          email: customer.email,
          phone: customer.phone,
          address: `${customer.addressLine1}, ${customer.city}, ${customer.state} ${customer.postalCode}`
        },
        invoice: {
          invoiceNumber: invoice.invoiceNumber,
          issueDate: invoice.issueDate,
          dueDate: invoice.dueDate,
          totalAmount: invoice.totalAmount,
          currency: invoice.currency,
          items: invoice.invoiceItems?.map(item => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total
          })) || [],
          notes: invoice.notes,
          paymentLink: invoice.paymentLink
        },
        reminder: {
          type: reminder.type,
          daysOverdue,
          previousReminders: reminder.attemptCount,
          customMessage: reminder.customMessage
        },
        payment: {
          totalPaid: invoice.totalPaid || 0,
          balanceDue: invoice.totalAmount - (invoice.totalPaid || 0),
          lastPaymentDate: invoice.lastPaymentDate,
          paymentHistory: [] // Would be populated from payments table
        }
      };

      // Generate subject line
      let subject = template.subject;
      if (reminder.customSubject) {
        subject = reminder.customSubject;
      } else {
        // Replace template variables
        subject = subject
          .replace('{{invoice.invoiceNumber}}', invoice.invoiceNumber)
          .replace('{{company.name}}', companyProfile.name)
          .replace('{{customer.name}}', customer.name);
      }

      return {
        success: true,
        subject,
        templateData,
        fromEmail: companyProfile.email
      };
    } catch (error) {
      return {
        success: false,
        subject: '',
        templateData: {},
        fromEmail: '',
        error: error.message
      };
    }
  }

  /**
   * Find invoices that need escalation
   */
  private static async findInvoicesNeedingEscalation(): Promise<EscalationData[]> {
    try {
      const escalationInvoices = await Invoice.findAll({
        where: {
          status: { [Op.in]: ['pending', 'overdue'] },
          dueDate: { [Op.lt]: new Date() },
          totalAmount: { [Op.gt]: Sequelize.col('totalPaid') }
        },
        include: [
          { model: Customer, as: 'customer' },
          { model: EmailReminder, as: 'reminders' }
        ]
      });

      const escalations: EscalationData[] = [];

      for (const invoice of escalationInvoices) {
        const daysOverdue = Math.floor((new Date().getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24));
        
        // Determine escalation level based on days overdue
        let escalationLevel: 'first' | 'second' | 'final' = 'first';
        if (daysOverdue >= 30) {
          escalationLevel = 'final';
        } else if (daysOverdue >= 14) {
          escalationLevel = 'second';
        }

        // Check if escalation is needed
        if (daysOverdue >= 7) {
          escalations.push({
            invoiceId: invoice.id,
            customerId: invoice.customerId,
            userId: invoice.userId,
            daysOverdue,
            amount: invoice.totalAmount - (invoice.totalPaid || 0),
            escalationLevel,
            escalationEmail: invoice.customer.email,
            previousReminders: invoice.reminders || []
          });
        }
      }

      return escalations;
    } catch (error) {
      console.error('❌ Error finding invoices needing escalation:', error);
      return [];
    }
  }

  /**
   * Send escalation email
   */
  private static async sendEscalationEmail(escalationData: EscalationData): Promise<boolean> {
    try {
      // This would send an escalation email to management
      // For now, just log the escalation
      console.log(`🚨 ESCALATION: Invoice ${escalationData.invoiceId} is ${escalationData.daysOverdue} days overdue. Amount: ${escalationData.amount}`);
      
      return true;
    } catch (error) {
      console.error(`❌ Error sending escalation email:`, error);
      return false;
    }
  }
}
