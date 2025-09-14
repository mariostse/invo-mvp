import cron from 'node-cron';
import Bull from 'bull';
import { ReminderProcessingService } from '../services/ReminderProcessingService';
import { ReminderSchedulingService } from '../services/ReminderSchedulingService';

// Initialize Bull queue for reminder processing
const reminderQueue = new Bull('reminder processing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD
  }
});

// Process queue jobs
reminderQueue.process('send-reminder', async (job) => {
  const { reminderId } = job.data;
  try {
    return await ReminderProcessingService.sendReminder(reminderId);
  } catch (error) {
    console.error(`❌ Error processing reminder job ${reminderId}:`, error);
    throw error;
  }
});

reminderQueue.process('process-due-reminders', async (job) => {
  try {
    return await ReminderProcessingService.processDueReminders();
  } catch (error) {
    console.error('❌ Error processing due reminders job:', error);
    throw error;
  }
});

reminderQueue.process('retry-failed-reminders', async (job) => {
  try {
    return await ReminderProcessingService.retryFailedReminders();
  } catch (error) {
    console.error('❌ Error processing retry job:', error);
    throw error;
  }
});

reminderQueue.process('process-escalations', async (job) => {
  try {
    return await ReminderProcessingService.processEscalations();
  } catch (error) {
    console.error('❌ Error processing escalations job:', error);
    throw error;
  }
});

// Schedule daily reminder processing (runs at 9 AM)
export const scheduleDailyReminderProcessing = () => {
  cron.schedule('0 9 * * *', async () => {
    console.log('🕘 Starting daily reminder processing...');
    try {
      // Process due reminders
      const processingResult = await ReminderProcessingService.processDueReminders();
      console.log(`✅ Daily reminder processing complete: ${processingResult.processed} processed`);
      
      // Schedule reminders for new overdue invoices
      await ReminderSchedulingService.scheduleRemindersForAllOverdueInvoices();
      console.log('✅ Scheduled reminders for overdue invoices');
      
    } catch (error) {
      console.error('❌ Error in daily reminder processing:', error);
    }
  }, {
    timezone: 'UTC'
  });
  
  console.log('📅 Scheduled daily reminder processing at 9:00 AM UTC');
};

// Schedule retry processing (runs every 4 hours)
export const scheduleRetryProcessing = () => {
  cron.schedule('0 */4 * * *', async () => {
    console.log('🔄 Starting retry processing for failed reminders...');
    try {
      const result = await ReminderProcessingService.retryFailedReminders();
      console.log(`✅ Retry processing complete: ${result.processed} processed`);
    } catch (error) {
      console.error('❌ Error in retry processing:', error);
    }
  }, {
    timezone: 'UTC'
  });
  
  console.log('📅 Scheduled retry processing every 4 hours');
};

// Schedule escalation processing (runs at 2 PM daily)
export const scheduleEscalationProcessing = () => {
  cron.schedule('0 14 * * *', async () => {
    console.log('🚨 Starting escalation processing...');
    try {
      const result = await ReminderProcessingService.processEscalations();
      console.log(`✅ Escalation processing complete: ${result.processed} processed`);
    } catch (error) {
      console.error('❌ Error in escalation processing:', error);
    }
  }, {
    timezone: 'UTC'
  });
  
  console.log('📅 Scheduled escalation processing at 2:00 PM UTC');
};

// Schedule weekend reminder processing (runs at 10 AM on weekdays)
export const scheduleWeekdayReminderProcessing = () => {
  cron.schedule('0 10 * * 1-5', async () => {
    console.log('📅 Starting weekday reminder processing...');
    try {
      // Process any reminders that might have been scheduled for weekends
      const result = await ReminderProcessingService.processDueReminders();
      console.log(`✅ Weekday reminder processing complete: ${result.processed} processed`);
    } catch (error) {
      console.error('❌ Error in weekday reminder processing:', error);
    }
  }, {
    timezone: 'UTC'
  });
  
  console.log('📅 Scheduled weekday reminder processing at 10:00 AM UTC (Mon-Fri)');
};

// Schedule monthly analytics generation (runs on 1st of month at 6 AM)
export const scheduleMonthlyAnalytics = () => {
  cron.schedule('0 6 1 * *', async () => {
    console.log('📊 Starting monthly reminder analytics generation...');
    try {
      // This would typically generate and store monthly analytics
      // For now, just log the event
      console.log('✅ Monthly analytics generation scheduled');
    } catch (error) {
      console.error('❌ Error in monthly analytics generation:', error);
    }
  }, {
    timezone: 'UTC'
  });
  
  console.log('📅 Scheduled monthly analytics generation on 1st of month at 6:00 AM UTC');
};

// Queue management functions
export const addReminderToQueue = async (reminderId: number, priority: 'high' | 'medium' | 'low' = 'medium') => {
  try {
    const job = await reminderQueue.add('send-reminder', { reminderId }, {
      priority: priority === 'high' ? 1 : priority === 'medium' ? 2 : 3,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000
      }
    });
    
    console.log(`📤 Added reminder ${reminderId} to queue with job ID: ${job.id}`);
    return job;
  } catch (error) {
    console.error(`❌ Error adding reminder ${reminderId} to queue:`, error);
    throw error;
  }
};

export const addBatchProcessingToQueue = async (type: 'process-due' | 'retry-failed' | 'escalations') => {
  try {
    const job = await reminderQueue.add(type, {}, {
      priority: 1, // High priority for batch operations
      attempts: 1,
      removeOnComplete: true
    });
    
    console.log(`📤 Added ${type} batch processing to queue with job ID: ${job.id}`);
    return job;
  } catch (error) {
    console.error(`❌ Error adding ${type} batch processing to queue:`, error);
    throw error;
  }
};

// Queue monitoring
export const getQueueStatus = async () => {
  try {
    const waiting = await reminderQueue.getWaiting();
    const active = await reminderQueue.getActive();
    const completed = await reminderQueue.getCompleted();
    const failed = await reminderQueue.getFailed();
    
    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      total: waiting.length + active.length + completed.length + failed.length
    };
  } catch (error) {
    console.error('❌ Error getting queue status:', error);
    return null;
  }
};

// Clean up completed jobs (runs every hour)
export const scheduleQueueCleanup = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      // Clean up completed jobs older than 24 hours
      const completedJobs = await reminderQueue.getCompleted();
      const cutoffTime = Date.now() - (24 * 60 * 60 * 1000);
      
      for (const job of completedJobs) {
        if (job.finishedOn && job.finishedOn < cutoffTime) {
          await job.remove();
        }
      }
      
      // Clean up failed jobs older than 7 days
      const failedJobs = await reminderQueue.getFailed();
      const failedCutoffTime = Date.now() - (7 * 24 * 60 * 60 * 1000);
      
      for (const job of failedJobs) {
        if (job.finishedOn && job.finishedOn < failedCutoffTime) {
          await job.remove();
        }
      }
      
      console.log('🧹 Queue cleanup completed');
    } catch (error) {
      console.error('❌ Error in queue cleanup:', error);
    }
  });
  
  console.log('📅 Scheduled queue cleanup every hour');
};

// Initialize all scheduled jobs
export const initializeReminderJobs = () => {
  try {
    scheduleDailyReminderProcessing();
    scheduleRetryProcessing();
    scheduleEscalationProcessing();
    scheduleWeekdayReminderProcessing();
    scheduleMonthlyAnalytics();
    scheduleQueueCleanup();
    
    console.log('✅ All reminder jobs initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing reminder jobs:', error);
  }
};

// Graceful shutdown
export const shutdownReminderJobs = async () => {
  try {
    console.log('🛑 Shutting down reminder jobs...');
    
    // Wait for active jobs to complete
    await reminderQueue.close();
    
    console.log('✅ Reminder jobs shut down successfully');
  } catch (error) {
    console.error('❌ Error shutting down reminder jobs:', error);
  }
};

// Export queue for external access
export { reminderQueue };
