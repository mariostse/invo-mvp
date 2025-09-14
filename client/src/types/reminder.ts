// Reminder-related types for the client application

export interface ReminderRule {
  id: string;
  name: string;
  daysOffset: number;
  isActive: boolean;
  templateId: string;
  emailTemplateId?: number;
  enabled?: boolean;
  customMessage?: string;
}

export interface ReminderSchedule {
  id: string;
  userId: number;
  name?: string;
  isActive: boolean;
  isDefault?: boolean;
  onDueReminder?: boolean;
  escalationEnabled?: boolean;
  escalationEmail?: string;
  escalationAfterDays?: number;
  applyToAllCustomers?: boolean;
  minimumAmount?: number;
  beforeDueReminders: ReminderRule[];
  afterDueReminders: ReminderRule[];
  excludedCustomerIds?: number[];
  excludedInvoiceIds?: number[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  type: 'reminder' | 'invoice' | 'receipt' | 'welcome';
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ReminderAnalytics {
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalPaid: number;
  openRate: number;
  clickRate: number;
  paymentRate: number;
  averageTimeToOpen: number;
  averageTimeToClick: number;
  averageTimeToPayment: number;
  topPerformingTemplates: Array<{
    id: string;
    name: string;
    sent: number;
    opened: number;
    clicked: number;
    paid: number;
    openRate: number;
    clickRate: number;
    paymentRate: number;
  }>;
  engagementLevels: {
    high: number;
    medium: number;
    low: number;
  };
  dayOfWeekPerformance: Array<{
    day: string;
    sent: number;
    rate: number;
  }>;
}
