export type EmailTemplateType = 'invoice' | 'reminder' | 'receipt' | 'custom';

export interface EmailTemplate {
  id: number;
  name: string;
  type: EmailTemplateType;
  subject: string;
  htmlBody: string;
  textBody: string;
  availableVariables: string[];
  isDefault?: boolean;
  isActive: boolean;
  userId?: number;
  createdAt?: Date;
  updatedAt?: Date;
  usageCount?: number;
  lastUsed?: Date;
}

export interface EmailTemplateData {
  name: string;
  type: EmailTemplateType;
  subject: string;
  htmlBody: string;
  textBody: string;
  availableVariables: string[];
  isDefault?: boolean;
  isActive?: boolean;
}

export interface TemplateVariable {
  key: string;
  description: string;
  category: 'customer' | 'invoice' | 'company' | 'system';
}

export interface TemplateAnalytics {
  openRate: number;
  clickRate: number;
  performance: 'good' | 'average' | 'poor';
}

export interface ValidationResult {
  isValid: boolean;
  errors: Array<{ message: string; field?: string; }>;
  warnings: Array<{ message: string; field?: string; }>;
}

export interface AccessibilityScore {
  score: number;
  level: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface ClientCompatibility {
  gmail: boolean;
  outlook: boolean;
  apple: boolean;
  yahoo: boolean;
  thunderbird: boolean;
}

export interface EmailPreviewData {
  htmlContent: string;
  textContent: string;
  subject: string;
  previewText: string;
  validation: ValidationResult;
  accessibility: AccessibilityScore;
  clientCompatibility: ClientCompatibility;
}
