// Template customization interface
export interface TemplateCustomization {
  // Colors
  primaryColor: string; // Hex color for headers, accents
  secondaryColor: string; // Hex color for borders, subtle elements
  
  // Typography
  fontFamily: 'Inter' | 'Roboto' | 'Open Sans' | 'Playfair Display';
  fontSize: 'small' | 'medium' | 'large';
  
  // Logo
  logoPosition: 'left' | 'center' | 'right';
  logoSize: 'small' | 'medium' | 'large';
  showLogo: boolean;
  
  // Layout Options
  showTaxNumber: boolean;
  showPaymentTerms: boolean;
  showItemCodes: boolean;
  showCompanyAddress: boolean;
  
  // Footer
  customFooterText?: string;
  showWebsite: boolean;
  showContactInfo: boolean;
  
  // Draft Watermark
  watermarkText: string;
  watermarkOpacity: number;
}

export interface TemplateCustomizationOptions {
  id: string;
  name: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  customizations: TemplateCustomization;
  previewImage?: string;
  isDefault: boolean;
}

export interface CompanyProfile {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  defaultCurrency: string;
  defaultPaymentTerms: number;
  invoiceNumberFormat: string;
  nextInvoiceNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceTemplate {
  id: number;
  userId: number;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  htmlTemplate: string;
  cssStyles: string;
  previewImage?: string;
  isCustomizable: boolean;
  isDefault: boolean;
  usageCount: number;
  lastUsed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplatePreviewData {
  templateId: string;
  customization: TemplateCustomization;
  companyProfile: CompanyProfile;
  sampleInvoiceData: any;
}

export interface TemplateCustomizationResult {
  html: string;
  css: string;
  previewImage?: Buffer;
}

export interface SaveCustomTemplateRequest {
  baseTemplateId: string;
  name: string;
  description: string;
  customization: TemplateCustomization;
}

// Template metadata interface
export interface TemplateMetadata {
  id: string;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  version: string;
  author: string;
  lastModified: Date;
  isDefault: boolean;
  isCustom: boolean;
}

// Template rendering options
export interface TemplateRenderOptions {
  template: string;
  data: InvoiceTemplateData;
  customization: TemplateCustomization;
  outputFormat: 'html' | 'pdf';
  paperSize?: 'a4' | 'letter' | 'legal' | 'a5' | 'a3';
  includeWatermark?: boolean;
  quality?: 'draft' | 'standard' | 'high';
}

// Invoice data for template rendering
export interface InvoiceTemplateData {
  // Company information
  companyName: string;
  companyAddress: string;
  companyCity: string;
  companyState: string;
  companyPostalCode: string;
  companyPhone: string;
  companyEmail: string;
  companyLogo?: string;
  companyInitials: string;
  companyTaxNumber?: string;
  
  // Customer information
  customerName: string;
  customerCompany?: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerPostalCode: string;
  customerCountry?: string;
  
  // Invoice details
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  paymentTerms?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  
  // Line items
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    tax?: number;
  }>;
  
  // Financial calculations
  subtotal: number;
  discountAmount?: number;
  taxRate?: number;
  taxAmount?: number;
  total: number;
  
  // Additional content
  notes?: string;
  termsAndConditions?: string;
  
  // Template display options
  showLogo: boolean;
  showCompanyInfo: boolean;
  showTaxNumber: boolean;
  showPaymentTerms: boolean;
}

// Template category definitions
export const TEMPLATE_CATEGORIES = {
  MODERN: 'modern',
  CLASSIC: 'classic',
  MINIMAL: 'minimal',
  CUSTOM: 'custom'
} as const;

export type TemplateCategory = typeof TEMPLATE_CATEGORIES[keyof typeof TEMPLATE_CATEGORIES];

// Font family options
export const FONT_FAMILIES = {
  INTER: 'inter',
  ROBOTO: 'roboto',
  OPEN_SANS: 'open-sans'
} as const;

export type FontFamily = typeof FONT_FAMILIES[keyof typeof FONT_FAMILIES];

// Logo position options
export const LOGO_POSITIONS = {
  LEFT: 'left',
  CENTER: 'center',
  RIGHT: 'right'
} as const;

export type LogoPosition = typeof LOGO_POSITIONS[keyof typeof LOGO_POSITIONS];

// Paper size options
export const PAPER_SIZES = {
  A4: 'a4',
  LETTER: 'letter',
  LEGAL: 'legal',
  A5: 'a5',
  A3: 'a3'
} as const;

export type PaperSize = typeof PAPER_SIZES[keyof typeof PAPER_SIZES];

// Quality options
export const QUALITY_OPTIONS = {
  DRAFT: 'draft',
  STANDARD: 'standard',
  HIGH: 'high'
} as const;

export type Quality = typeof QUALITY_OPTIONS[keyof typeof QUALITY_OPTIONS];

// Default template customizations
export const DEFAULT_TEMPLATE_CUSTOMIZATIONS: Record<TemplateCategory, TemplateCustomization> = {
  [TEMPLATE_CATEGORIES.MODERN]: {
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    fontFamily: FONT_FAMILIES.INTER,
    logoPosition: LOGO_POSITIONS.LEFT,
    showTaxNumber: true,
    showPaymentTerms: true
  },
  [TEMPLATE_CATEGORIES.CLASSIC]: {
    primaryColor: '#000000',
    secondaryColor: '#333333',
    fontFamily: FONT_FAMILIES.OPEN_SANS,
    logoPosition: LOGO_POSITIONS.LEFT,
    showTaxNumber: true,
    showPaymentTerms: true
  },
  [TEMPLATE_CATEGORIES.MINIMAL]: {
    primaryColor: '#000000',
    secondaryColor: '#666666',
    fontFamily: FONT_FAMILIES.INTER,
    logoPosition: LOGO_POSITIONS.CENTER,
    showTaxNumber: false,
    showPaymentTerms: false
  },
  [TEMPLATE_CATEGORIES.CUSTOM]: {
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    fontFamily: FONT_FAMILIES.INTER,
    logoPosition: LOGO_POSITIONS.LEFT,
    showTaxNumber: true,
    showPaymentTerms: true
  }
};

// Template validation
export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Template validation function
export function validateTemplateCustomization(
  customization: Partial<TemplateCustomization>
): TemplateValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate colors
  if (customization.primaryColor && !isValidHexColor(customization.primaryColor)) {
    errors.push('Primary color must be a valid hex color');
  }

  if (customization.secondaryColor && !isValidHexColor(customization.secondaryColor)) {
    errors.push('Secondary color must be a valid hex color');
  }

  // Validate font family
  if (customization.fontFamily && !Object.values(FONT_FAMILIES).includes(customization.fontFamily as FontFamily)) {
    errors.push('Font family must be one of: inter, roboto, open-sans');
  }

  // Validate logo position
  if (customization.logoPosition && !Object.values(LOGO_POSITIONS).includes(customization.logoPosition as LogoPosition)) {
    errors.push('Logo position must be one of: left, center, right');
  }

  // Validate boolean values
  if (customization.showTaxNumber !== undefined && typeof customization.showTaxNumber !== 'boolean') {
    errors.push('showTaxNumber must be a boolean value');
  }

  if (customization.showPaymentTerms !== undefined && typeof customization.showPaymentTerms !== 'boolean') {
    errors.push('showPaymentTerms must be a boolean value');
  }

  // Validate custom CSS
  if (customization.customCSS && typeof customization.customCSS !== 'string') {
    errors.push('Custom CSS must be a string');
  }

  // Warnings for potentially problematic customizations
  if (customization.primaryColor === customization.secondaryColor) {
    warnings.push('Primary and secondary colors are the same, which may affect readability');
  }

  if (customization.customCSS && customization.customCSS.length > 10000) {
    warnings.push('Custom CSS is very long, which may impact performance');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

// Helper function to validate hex colors
function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}

// Template utility functions
export function getTemplateCategoryDisplayName(category: TemplateCategory): string {
  const displayNames: Record<TemplateCategory, string> = {
    [TEMPLATE_CATEGORIES.MODERN]: 'Modern',
    [TEMPLATE_CATEGORIES.CLASSIC]: 'Classic',
    [TEMPLATE_CATEGORIES.MINIMAL]: 'Minimal',
    [TEMPLATE_CATEGORIES.CUSTOM]: 'Custom'
  };
  return displayNames[category];
}

export function getFontFamilyDisplayName(fontFamily: FontFamily): string {
  const displayNames: Record<FontFamily, string> = {
    [FONT_FAMILIES.INTER]: 'Inter',
    [FONT_FAMILIES.ROBOTO]: 'Roboto',
    [FONT_FAMILIES.OPEN_SANS]: 'Open Sans'
  };
  return displayNames[fontFamily];
}

export function getLogoPositionDisplayName(logoPosition: LogoPosition): string {
  const displayNames: Record<LogoPosition, string> = {
    [LOGO_POSITIONS.LEFT]: 'Left',
    [LOGO_POSITIONS.CENTER]: 'Center',
    [LOGO_POSITIONS.RIGHT]: 'Right'
  };
  return displayNames[logoPosition];
}

// Export all types and constants
export * from './template';
