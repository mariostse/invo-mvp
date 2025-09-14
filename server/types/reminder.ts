import { EmailReminderAttributes, ReminderScheduleAttributes, ReminderRule } from '../models/EmailReminder';
import { ReminderSchedule } from '../models/ReminderSchedule';

// Reminder Schedule Data
export interface ReminderScheduleData {
  name: string;
  isDefault?: boolean;
  isActive?: boolean;
  beforeDueReminders: ReminderRule[];
  onDueReminder: boolean;
  afterDueReminders: ReminderRule[];
  escalationEnabled?: boolean;
  escalationEmail?: string;
  escalationAfterDays?: number;
  applyToAllCustomers?: boolean;
  excludedCustomerIds?: number[];
  minimumAmount?: number;
}

// Reminder Processing
export interface ProcessingResult {
  success: boolean;
  processed: number;
  succeeded: number;
  failed: number;
  errors: string[];
  timestamp: Date;
}

export interface ReminderProcessingOptions {
  userId?: number;
  invoiceId?: number;
  customerId?: number;
  type?: string;
  status?: string;
  limit?: number;
  dryRun?: boolean;
}

// Customer Preferences
export interface ReminderPreferences {
  customerId: number;
  emailFrequency: 'daily' | 'weekly' | 'monthly' | 'never';
  preferredTime: string; // HH:MM format
  timezone: string;
  language: string;
  optOut: boolean;
  lastReminderDate?: Date;
  nextReminderDate?: Date;
}

// Reminder Analytics
export interface ReminderAnalytics {
  totalReminders: number;
  sentReminders: number;
  openedReminders: number;
  clickedReminders: number;
  failedReminders: number;
  cancelledReminders: number;
  
  // Effectiveness metrics
  openRate: number;
  clickRate: number;
  failureRate: number;
  
  // Timing analysis
  averageResponseTime: number; // in days
  mostEffectiveTiming: {
    beforeDue: number;
    onDue: number;
    afterDue: number;
  };
  
  // Revenue impact
  totalRecovered: number;
  averageRecoveryAmount: number;
  recoveryRate: number;
  
  // Customer engagement
  topRespondingCustomers: Array<{
    customerId: number;
    customerName: string;
    responseRate: number;
    totalReminders: number;
  }>;
  
  // Template performance
  templateEffectiveness: Array<{
    templateId: number;
    templateName: string;
    openRate: number;
    clickRate: number;
    recoveryRate: number;
  }>;
  
  dateRange: {
    start: Date;
    end: Date;
  };
}

// Escalation Data
export interface EscalationData {
  invoiceId: number;
  customerId: number;
  userId: number;
  daysOverdue: number;
  amount: number;
  escalationLevel: 'first' | 'second' | 'final';
  escalationEmail: string;
  previousReminders: EmailReminderAttributes[];
}

// Reminder Queue Item
export interface ReminderQueueItem {
  reminderId: number;
  priority: 'high' | 'medium' | 'low';
  scheduledTime: Date;
  retryCount: number;
  maxRetries: number;
  data: {
    invoiceId: number;
    customerId: number;
    userId: number;
    type: string;
    templateId: number;
  };
}

// Business Logic Rules
export interface ReminderBusinessRules {
  skipWeekends: boolean;
  skipHolidays: boolean;
  businessHoursOnly: boolean;
  businessHoursStart: string; // HH:MM
  businessHoursEnd: string; // HH:MM
  timezone: string;
  maxRemindersPerInvoice: number;
  minDaysBetweenReminders: number;
  escalationThresholds: {
    first: number; // days overdue
    second: number;
    final: number;
  };
}

// Customer Communication Preferences
export interface CustomerCommunicationPreferences {
  customerId: number;
  preferredContactMethod: 'email' | 'sms' | 'phone' | 'mail';
  emailPreferences: {
    frequency: 'immediate' | 'daily' | 'weekly' | 'monthly';
    timeOfDay: string; // HH:MM
    timezone: string;
    language: string;
  };
  reminderPreferences: {
    beforeDue: boolean;
    onDue: boolean;
    afterDue: boolean;
    escalation: boolean;
  };
  optOutReasons?: string[];
  lastUpdated: Date;
}

// Reminder Template Data
export interface ReminderTemplateData {
  company: {
    name: string;
    email: string;
    phone?: string;
    website?: string;
    logoUrl?: string;
    address: string;
  };
  customer: {
    name: string;
    contactPerson: string;
    email: string;
    phone?: string;
    address: string;
  };
  invoice: {
    invoiceNumber: string;
    issueDate: Date;
    dueDate: Date;
    totalAmount: number;
    currency: string;
    items: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      total: number;
    }>;
    notes?: string;
    paymentLink?: string;
  };
  reminder: {
    type: string;
    daysOverdue: number;
    previousReminders: number;
    escalationLevel?: string;
    customMessage?: string;
  };
  payment: {
    totalPaid: number;
    balanceDue: number;
    lastPaymentDate?: Date;
    paymentHistory: Array<{
      date: Date;
      amount: number;
      method: string;
    }>;
  };
}
