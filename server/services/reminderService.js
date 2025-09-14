const cron = require('node-cron');
const { Invoice, Customer } = require('../models');
const { sendReminderEmail } = require('./emailService');
const { Op } = require('sequelize');

// Company information for emails
const COMPANY_INFO = {
  name: process.env.COMPANY_NAME || 'Your Company Name',
  address: process.env.COMPANY_ADDRESS || '123 Business St, City, State 12345',
  email: process.env.COMPANY_EMAIL || 'billing@yourcompany.com',
  phone: process.env.COMPANY_PHONE || '+1 (555) 123-4567'
};

// Reminder schedule configuration
const REMINDER_SCHEDULES = {
  due_soon: {
    cron: '0 9 * * *', // Every day at 9:00 AM
    daysOffset: 3, // 3 days before due date
    description: 'Due Soon Reminder'
  },
  due_today: {
    cron: '0 9 * * *', // Every day at 9:00 AM
    daysOffset: 0, // On due date
    description: 'Due Today Reminder'
  },
  overdue: {
    cron: '0 9 * * *', // Every day at 9:00 AM
    daysOffset: 7, // 7 days after due date
    description: 'Overdue Reminder'
  }
};

// Track sent reminders to avoid duplicates
const sentReminders = new Map();

// Generate reminder key for tracking
const getReminderKey = (invoiceId, reminderType) => `${invoiceId}_${reminderType}`;

// Check if reminder was already sent
const wasReminderSent = (invoiceId, reminderType) => {
  const key = getReminderKey(invoiceId, reminderType);
  return sentReminders.has(key);
};

// Mark reminder as sent
const markReminderSent = (invoiceId, reminderType) => {
  const key = getReminderKey(invoiceId, reminderType);
  sentReminders.set(key, new Date());
  
  // Clean up old entries (older than 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  for (const [key, date] of sentReminders.entries()) {
    if (date < thirtyDaysAgo) {
      sentReminders.delete(key);
    }
  }
};

// Get invoices that need reminders
const getInvoicesForReminder = async (reminderType) => {
  try {
    const schedule = REMINDER_SCHEDULES[reminderType];
    if (!schedule) {
      throw new Error(`Invalid reminder type: ${reminderType}`);
    }

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + schedule.daysOffset);
    targetDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const whereClause = {
      status: ['Sent', 'Overdue'],
      dueDate: {
        [Op.gte]: targetDate,
        [Op.lt]: nextDay
      }
    };

    // For overdue reminders, check if it's been 7+ days since due date
    if (reminderType === 'overdue') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);
      
      whereClause.dueDate = {
        [Op.lt]: sevenDaysAgo
      };
    }

    const invoices = await Invoice.findAll({
      where: whereClause,
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'email', 'address', 'paymentTerms']
        }
      ]
    });

    return invoices;
  } catch (error) {
    console.error(`❌ Error getting invoices for ${reminderType} reminder:`, error);
    return [];
  }
};

// Send reminder for a specific invoice
const sendInvoiceReminder = async (invoice, reminderType) => {
  try {
    // Check if reminder was already sent
    if (wasReminderSent(invoice.id, reminderType)) {
      console.log(`⏭️ Reminder already sent for invoice ${invoice.invoiceNumber} (${reminderType})`);
      return false;
    }

    // Send reminder email
    const success = await sendReminderEmail(
      invoice,
      invoice.customer,
      reminderType,
      COMPANY_INFO
    );

    if (success) {
      // Mark reminder as sent
      markReminderSent(invoice.id, reminderType);
      
      // Update invoice status to 'Overdue' if it's overdue
      if (reminderType === 'overdue' && invoice.status === 'Sent') {
        await invoice.update({ status: 'Overdue' });
        console.log(`🔄 Updated invoice ${invoice.invoiceNumber} status to Overdue`);
      }

      console.log(`✅ ${reminderType} reminder sent for invoice ${invoice.invoiceNumber}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error(`❌ Error sending ${reminderType} reminder for invoice ${invoice.invoiceNumber}:`, error);
    return false;
  }
};

// Process reminders for a specific type
const processReminders = async (reminderType) => {
  try {
    console.log(`🔄 Processing ${reminderType} reminders...`);
    
    const invoices = await getInvoicesForReminder(reminderType);
    console.log(`📋 Found ${invoices.length} invoices for ${reminderType} reminders`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const invoice of invoices) {
      try {
        const success = await sendInvoiceReminder(invoice, reminderType);
        if (success) {
          successCount++;
        } else {
          errorCount++;
        }
      } catch (error) {
        console.error(`❌ Error processing reminder for invoice ${invoice.invoiceNumber}:`, error);
        errorCount++;
      }
    }
    
    console.log(`✅ ${reminderType} reminders completed: ${successCount} sent, ${errorCount} errors`);
    return { successCount, errorCount };
  } catch (error) {
    console.error(`❌ Error processing ${reminderType} reminders:`, error);
    return { successCount: 0, errorCount: 1 };
  }
};

// Initialize reminder schedules
const initializeReminderSchedules = () => {
  console.log('🚀 Initializing reminder schedules...');
  
  // Schedule due soon reminders (3 days before due date)
  cron.schedule(REMINDER_SCHEDULES.due_soon.cron, async () => {
    console.log('⏰ Running due soon reminder job...');
    await processReminders('due_soon');
  }, {
    scheduled: true,
    timezone: process.env.TZ || 'America/New_York'
  });
  
  // Schedule due today reminders
  cron.schedule(REMINDER_SCHEDULES.due_today.cron, async () => {
    console.log('⏰ Running due today reminder job...');
    await processReminders('due_today');
  }, {
    scheduled: true,
    timezone: process.env.TZ || 'America/New_York'
  });
  
  // Schedule overdue reminders (7 days after due date)
  cron.schedule(REMINDER_SCHEDULES.overdue.cron, async () => {
    console.log('⏰ Running overdue reminder job...');
    await processReminders('overdue');
  }, {
    scheduled: true,
    timezone: process.env.TZ || 'America/New_York'
  });
  
  console.log('✅ Reminder schedules initialized');
  console.log('📅 Reminder Schedule:');
  console.log(`   Due Soon (3 days before): ${REMINDER_SCHEDULES.due_soon.cron} - ${REMINDER_SCHEDULES.due_soon.description}`);
  console.log(`   Due Today: ${REMINDER_SCHEDULES.due_today.cron} - ${REMINDER_SCHEDULES.due_today.description}`);
  console.log(`   Overdue (7 days after): ${REMINDER_SCHEDULES.overdue.cron} - ${REMINDER_SCHEDULES.overdue.description}`);
};

// Manual reminder trigger (for testing or immediate sending)
const triggerManualReminder = async (invoiceId, reminderType) => {
  try {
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
      throw new Error('Invoice not found');
    }

    if (!['Sent', 'Overdue'].includes(invoice.status)) {
      throw new Error('Invoice status does not allow reminders');
    }

    const success = await sendInvoiceReminder(invoice, reminderType);
    return { success, message: success ? 'Reminder sent successfully' : 'Failed to send reminder' };
  } catch (error) {
    console.error('❌ Error triggering manual reminder:', error);
    return { success: false, message: error.message };
  }
};

// Get reminder statistics
const getReminderStats = () => {
  const stats = {
    totalScheduled: Object.keys(REMINDER_SCHEDULES).length,
    schedules: REMINDER_SCHEDULES,
    sentRemindersCount: sentReminders.size,
    companyInfo: COMPANY_INFO
  };
  
  return stats;
};

// Update company information
const updateCompanyInfo = (newInfo) => {
  Object.assign(COMPANY_INFO, newInfo);
  console.log('✅ Company information updated:', COMPANY_INFO);
};

// Update reminder schedules
const updateReminderSchedules = (newSchedules) => {
  // Stop existing schedules
  cron.getTasks().forEach(task => task.stop());
  
  // Update schedules
  Object.assign(REMINDER_SCHEDULES, newSchedules);
  
  // Reinitialize with new schedules
  initializeReminderSchedules();
  
  console.log('✅ Reminder schedules updated and reinitialized');
};

// Health check for reminder service
const healthCheck = () => {
  const tasks = cron.getTasks();
  const activeTasks = tasks.length;
  
  return {
    status: 'healthy',
    activeTasks,
    schedules: REMINDER_SCHEDULES,
    lastCheck: new Date().toISOString()
  };
};

module.exports = {
  initializeReminderSchedules,
  processReminders,
  triggerManualReminder,
  getReminderStats,
  updateCompanyInfo,
  updateReminderSchedules,
  healthCheck,
  REMINDER_SCHEDULES,
  COMPANY_INFO
};
