import { EmailTemplate, EmailTemplateAttributes } from '../models/EmailTemplate';

// Existing interfaces
export interface EmailOptions {
  to: string | string[];
  subject: string;
  templateName: string;
  templateData: Record<string, any>;
  attachments?: EmailAttachment[];
  from?: string;
  replyTo?: string;
}

export interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType?: string;
  disposition?: 'attachment' | 'inline';
  contentId?: string;
}

export interface EmailDeliveryResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface SendGridWebhook {
  event: 'delivered' | 'opened' | 'clicked' | 'bounced' | 'dropped' | 'spamreport';
  email: string;
  timestamp: number;
  'smtp-id': string;
  sg_event_id: string;
  sg_message_id: string;
  useragent?: string;
  ip?: string;
  url?: string;
  reason?: string;
}

// New template editor interfaces
export interface TemplateVariable {
  key: string;
  description: string;
  category: 'customer' | 'invoice' | 'company' | 'system';
}

export interface TemplateVariables {
  [key: string]: string | number | Date;
}

export interface CompiledTemplate {
  html: string;
  text: string;
  subject: string;
  variables: TemplateVariables;
}

export interface TemplateExport {
  name: string;
  type: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  availableVariables: string[];
  metadata: {
    exportedAt: Date;
    version: string;
    system: string;
  };
}

export interface TemplateAnalytics {
  templateId: number;
  totalSent: number;
  totalDelivered: number;
  totalOpened: number;
  totalClicked: number;
  openRate: number;
  clickRate: number;
  deliveryRate: number;
  lastUsed?: Date;
  usageCount: number;
  performance: 'good' | 'average' | 'poor';
}

export interface EmailTemplateData {
  name: string;
  type: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  availableVariables?: string[];
  isDefault?: boolean;
  isActive?: boolean;
}

export interface EmailPreviewData {
  customer: {
    name: string;
    company: string;
    email: string;
    phone: string;
    address: string;
  };
  invoice: {
    number: string;
    date: string;
    dueDate: string;
    total: string;
    amountDue: string;
    currency: string;
    notes?: string;
  };
  company: {
    name: string;
    email: string;
    phone: string;
    website: string;
    address: string;
    logo?: string;
    primaryColor: string;
  };
  paymentLink: string;
  invoiceLink: string;
  unsubscribeLink: string;
  currentDate: string;
  currentYear: string;
}

// Validation interfaces (re-exported from emailValidation.ts)
export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
  line?: number;
  column?: number;
  code: string;
}

export interface ValidationWarning {
  type: 'warning';
  message: string;
  line?: number;
  column?: number;
  code: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface AccessibilityScore {
  score: number;
  level: 'excellent' | 'good' | 'fair' | 'poor';
  issues: string[];
  recommendations: string[];
}

export interface ClientCompatibility {
  gmail: 'compatible' | 'partial' | 'incompatible';
  outlook: 'compatible' | 'partial' | 'incompatible';
  appleMail: 'compatible' | 'partial' | 'incompatible';
  thunderbird: 'compatible' | 'partial' | 'incompatible';
  issues: string[];
}

// Re-export EmailTemplate for convenience
export { EmailTemplate, EmailTemplateAttributes };
