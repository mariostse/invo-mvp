import { useState, useEffect, useCallback } from 'react';
import { TemplateCustomization } from '../types/template';

export interface CompanyProfile {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  defaultCurrency?: string;
  defaultPaymentTerms?: number;
  invoiceNumberFormat?: string;
  nextInvoiceNumber?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceTemplate {
  id: string;
  userId: number;
  name: string;
  description?: string;
  category: string;
  htmlTemplate: string;
  cssStyles: string;
  isCustomizable: boolean;
  isDefault: boolean;
  usageCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

interface UseTemplateCustomizationReturn {
  // State
  templates: InvoiceTemplate[];
  selectedTemplate: InvoiceTemplate | null;
  customization: TemplateCustomization;
  previewLoading: boolean;
  previewUrl: string | null;
  
  // Actions
  selectTemplate: (templateId: string) => void;
  updateCustomization: (changes: Partial<TemplateCustomization>) => void;
  generatePreview: () => Promise<void>;
  saveCustomTemplate: (name: string) => Promise<void>;
  resetCustomization: () => void;
  
  // Company Profile
  companyProfile: CompanyProfile | null;
  updateCompanyProfile: (profile: Partial<CompanyProfile>) => Promise<void>;
}

const useTemplateCustomization = (): UseTemplateCustomizationReturn => {
  // State
  const [templates, setTemplates] = useState<InvoiceTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplate | null>(null);
  const [customization, setCustomization] = useState<TemplateCustomization>({
    primaryColor: '#3B82F6',
    secondaryColor: '#6B7280',
    fontFamily: 'Inter',
    fontSize: 'medium',
    logoPosition: 'left',
    logoSize: 'medium',
    showLogo: true,
    showTaxNumber: true,
    showPaymentTerms: true,
    showNotes: true,
    showItemCodes: false,
    customFooterText: '',
    watermarkText: 'DRAFT',
    watermarkOpacity: 10,
    headerHeight: 120,
    footerHeight: 80,
    margins: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    }
  });
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
    loadCompanyProfile();
  }, []);

  // Load available templates
  const loadTemplates = useCallback(async () => {
    try {
      // In real app, this would be an API call
      const mockTemplates: InvoiceTemplate[] = [
        {
          id: 'modern',
          userId: 1,
          name: 'Modern',
          description: 'Clean, contemporary design with blue/gray color scheme',
          category: 'modern',
          htmlTemplate: '',
          cssStyles: '',
          isCustomizable: true,
          isDefault: true,
          usageCount: 45,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'classic',
          userId: 1,
          name: 'Classic',
          description: 'Traditional business layout with formal typography',
          category: 'classic',
          htmlTemplate: '',
          cssStyles: '',
          isCustomizable: true,
          isDefault: false,
          usageCount: 32,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'minimal',
          userId: 1,
          name: 'Minimal',
          description: 'Ultra-clean design with lots of white space',
          category: 'minimal',
          htmlTemplate: '',
          cssStyles: '',
          isCustomizable: true,
          isDefault: false,
          usageCount: 28,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      setTemplates(mockTemplates);
      
      // Set first template as default
      if (mockTemplates.length > 0) {
        setSelectedTemplate(mockTemplates[0]);
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  }, []);

  // Load company profile
  const loadCompanyProfile = useCallback(async () => {
    try {
      // In real app, this would be an API call
      const mockProfile: CompanyProfile = {
        id: 1,
        userId: 1,
        name: 'Your Company Name',
        email: 'company@example.com',
        phone: '(555) 123-4567',
        website: 'https://example.com',
        taxNumber: '12-3456789',
        addressLine1: '123 Business Street',
        addressLine2: 'Suite 100',
        city: 'Business City',
        state: 'BC',
        postalCode: '12345',
        country: 'United States',
        logoUrl: '/uploads/logos/company-logo.png',
        primaryColor: '#3B82F6',
        secondaryColor: '#6B7280',
        fontFamily: 'Inter',
        defaultCurrency: 'USD',
        defaultPaymentTerms: 30,
        invoiceNumberFormat: 'INV-{YYYY}-{NNNN}',
        nextInvoiceNumber: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setCompanyProfile(mockProfile);
      
      // Apply company profile colors to customization
      setCustomization((prev: TemplateCustomization) => ({
        ...prev,
        primaryColor: mockProfile.primaryColor,
        secondaryColor: mockProfile.secondaryColor,
        fontFamily: mockProfile.fontFamily as any
      }));
    } catch (error) {
      console.error('Failed to load company profile:', error);
    }
  }, []);

  // Select template
  const selectTemplate = useCallback((templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      
      // Apply template-specific default customization
      const templateDefaults = getTemplateDefaults(templateId);
      setCustomization((prev: TemplateCustomization) => ({
        ...prev,
        ...templateDefaults
      }));
    }
  }, [templates]);

  // Get template-specific defaults
  const getTemplateDefaults = (templateId: string): Partial<TemplateCustomization> => {
    const defaults: Record<string, Partial<TemplateCustomization>> = {
      modern: {
        primaryColor: '#3B82F6',
        secondaryColor: '#6B7280',
        fontFamily: 'Inter',
        fontSize: 'medium',
        logoPosition: 'left',
        logoSize: 'medium'
      },
      classic: {
        primaryColor: '#1F2937',
        secondaryColor: '#6B7280',
        fontFamily: 'Roboto',
        fontSize: 'medium',
        logoPosition: 'center',
        logoSize: 'medium'
      },
      minimal: {
        primaryColor: '#374151',
        secondaryColor: '#9CA3AF',
        fontFamily: 'Open Sans',
        fontSize: 'medium',
        logoPosition: 'left',
        logoSize: 'small'
      }
    };

    return defaults[templateId] || defaults.modern;
  };

  // Update customization
  const updateCustomization = useCallback((changes: Partial<TemplateCustomization>) => {
    setCustomization((prev: TemplateCustomization) => ({
      ...prev,
      ...changes
    }));
  }, []);

  // Generate preview
  const generatePreview = useCallback(async () => {
    if (!selectedTemplate) return;

    setPreviewLoading(true);
    try {
      // In real app, this would call the backend API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock preview URL
      setPreviewUrl(`/api/templates/preview/${selectedTemplate.id}`);
    } catch (error) {
      console.error('Failed to generate preview:', error);
    } finally {
      setPreviewLoading(false);
    }
  }, [selectedTemplate]);

  // Save custom template
  const saveCustomTemplate = useCallback(async (name: string) => {
    if (!selectedTemplate) return;

    try {
      // In real app, this would call the backend API
      const customTemplate: InvoiceTemplate = {
        id: `custom-${Date.now()}`,
        userId: 1,
        name,
        description: `Custom ${selectedTemplate.name} template`,
        category: 'custom',
        htmlTemplate: selectedTemplate.htmlTemplate,
        cssStyles: selectedTemplate.cssStyles,
        isCustomizable: true,
        isDefault: false,
        usageCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setTemplates(prev => [...prev, customTemplate]);
      
      // Select the new custom template
      setSelectedTemplate(customTemplate);
      
      console.log('Custom template saved:', customTemplate);
    } catch (error) {
      console.error('Failed to save custom template:', error);
      throw error;
    }
  }, [selectedTemplate]);

  // Reset customization to defaults
  const resetCustomization = useCallback(() => {
    if (selectedTemplate) {
      const defaults = getTemplateDefaults(selectedTemplate.id);
      setCustomization((prev: TemplateCustomization) => ({
        ...prev,
        ...defaults
      }));
    }
  }, [selectedTemplate]);

  // Update company profile
  const updateCompanyProfile = useCallback(async (profile: Partial<CompanyProfile>) => {
    try {
      // In real app, this would call the backend API
      setCompanyProfile((prev: CompanyProfile | null) => prev ? { ...prev, ...profile } : null);
      
      // Update customization if colors or font changed
      if (profile.primaryColor || profile.secondaryColor || profile.fontFamily) {
        setCustomization((prev: TemplateCustomization) => ({
          ...prev,
          ...(profile.primaryColor && { primaryColor: profile.primaryColor }),
          ...(profile.secondaryColor && { secondaryColor: profile.secondaryColor }),
          ...(profile.fontFamily && { fontFamily: profile.fontFamily as any })
        }));
      }
    } catch (error) {
      console.error('Failed to update company profile:', error);
      throw error;
    }
  }, []);

  return {
    // State
    templates,
    selectedTemplate,
    customization,
    previewLoading,
    previewUrl,
    
    // Actions
    selectTemplate,
    updateCustomization,
    generatePreview,
    saveCustomTemplate,
    resetCustomization,
    
    // Company Profile
    companyProfile,
    updateCompanyProfile
  };
};

export default useTemplateCustomization;
