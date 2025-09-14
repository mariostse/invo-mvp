// Template-related types for the client application

export interface TemplateCustomization {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize?: string;
  logoPosition: 'left' | 'center' | 'right';
  logoSize?: string;
  showLogo?: boolean;
  showTaxNumber: boolean;
  showPaymentTerms: boolean;
  showNotes: boolean;
  showItemCodes?: boolean;
  showCompanyAddress?: boolean;
  showWebsite?: boolean;
  showContactInfo?: boolean;
  customFooterText?: string;
  watermarkText?: string;
  watermarkOpacity?: number;
  headerHeight?: number;
  footerHeight?: number;
  margins?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  htmlTemplate?: string;
  cssStyles?: string;
  isCustomizable?: boolean;
  usageCount?: number;
  lastUsed?: Date;
  styles: {
    layout: 'standard' | 'compact' | 'detailed' | 'minimal';
    colors: {
      primary: string;
      secondary: string;
      accent: string;
    };
    typography: {
      fontFamily: string;
      fontSize: string;
      lineHeight: string;
    };
  };
  isActive: boolean;
  isDefault?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}
