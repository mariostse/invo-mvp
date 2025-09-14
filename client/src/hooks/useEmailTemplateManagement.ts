import { useState, useEffect, useCallback } from 'react';
import { EmailTemplate, EmailTemplateData, TemplateVariable } from '../types/email';

interface UseEmailTemplateManagementReturn {
  templates: EmailTemplate[];
  selectedTemplate: EmailTemplate | null;
  loading: boolean;
  error: string | null;
  availableVariables: TemplateVariable[];
  
  // Template operations
  createTemplate: (templateData: EmailTemplateData) => Promise<EmailTemplate>;
  updateTemplate: (templateId: number, templateData: EmailTemplateData) => Promise<EmailTemplate>;
  deleteTemplate: (templateId: number) => Promise<void>;
  duplicateTemplate: (template: EmailTemplate) => Promise<EmailTemplate>;
  exportTemplate: (template: EmailTemplate) => Promise<void>;
  importTemplate: (file: File) => Promise<EmailTemplate>;
  setDefaultTemplate: (templateId: number) => Promise<void>;
  
  // Template selection
  selectTemplate: (template: EmailTemplate | null) => void;
  
  // Validation
  validateTemplate: (htmlContent: string, textContent: string) => Promise<{ isValid: boolean; errors: any[]; warnings: any[]; score: number }>; 
  
  // Search and filtering
  searchTemplates: (query: string) => EmailTemplate[];
  filterTemplatesByType: (type: string) => EmailTemplate[];
  getTemplatesByType: (type: string) => EmailTemplate[];
  
  // Utility functions
  getTemplateById: (id: number) => EmailTemplate | null;
  getDefaultTemplate: (type: string) => EmailTemplate | null;
  isTemplateActive: (templateId: number) => boolean;
  getTemplateUsage: (templateId: number) => number;
}

export const useEmailTemplateManagement = (): UseEmailTemplateManagementReturn => {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Available template variables
  const availableVariables: TemplateVariable[] = [
    // Customer variables
    { key: 'customer.name', description: 'Customer full name', category: 'customer' },
    { key: 'customer.company', description: 'Customer company name', category: 'customer' },
    { key: 'customer.email', description: 'Customer email address', category: 'customer' },
    { key: 'customer.phone', description: 'Customer phone number', category: 'customer' },
    { key: 'customer.address', description: 'Customer full address', category: 'customer' },
    
    // Invoice variables
    { key: 'invoice.number', description: 'Invoice number', category: 'invoice' },
    { key: 'invoice.date', description: 'Invoice issue date', category: 'invoice' },
    { key: 'invoice.dueDate', description: 'Invoice due date', category: 'invoice' },
    { key: 'invoice.total', description: 'Invoice total amount', category: 'invoice' },
    { key: 'invoice.amountDue', description: 'Amount currently due', category: 'invoice' },
    { key: 'invoice.currency', description: 'Invoice currency', category: 'invoice' },
    { key: 'invoice.notes', description: 'Invoice notes or terms', category: 'invoice' },
    
    // Company variables
    { key: 'company.name', description: 'Your company name', category: 'company' },
    { key: 'company.email', description: 'Your company email', category: 'company' },
    { key: 'company.phone', description: 'Your company phone', category: 'company' },
    { key: 'company.website', description: 'Your company website', category: 'company' },
    { key: 'company.address', description: 'Your company address', category: 'company' },
    { key: 'company.logo', description: 'Your company logo URL', category: 'company' },
    { key: 'company.primaryColor', description: 'Your company primary color', category: 'company' },
    
    // System variables
    { key: 'paymentLink', description: 'Direct payment link', category: 'system' },
    { key: 'invoiceLink', description: 'Invoice viewing link', category: 'system' },
    { key: 'unsubscribeLink', description: 'Unsubscribe link', category: 'system' },
    { key: 'currentDate', description: 'Current date', category: 'system' },
    { key: 'currentYear', description: 'Current year', category: 'system' }
  ];

  // Load templates from API
  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Replace with actual API call
      const response = await fetch('/api/email/templates');
      if (!response.ok) {
        throw new Error('Failed to load templates');
      }
      
      const data = await response.json();
      setTemplates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new template
  const createTemplate = useCallback(async (templateData: EmailTemplateData): Promise<EmailTemplate> => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Replace with actual API call
      const response = await fetch('/api/email/templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create template');
      }
      
      const newTemplate = await response.json();
      setTemplates(prev => [...prev, newTemplate]);
      return newTemplate;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create template';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update existing template
  const updateTemplate = useCallback(async (templateId: number, templateData: EmailTemplateData): Promise<EmailTemplate> => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Replace with actual API call
      const response = await fetch(`/api/email/templates/${templateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update template');
      }
      
      const updatedTemplate = await response.json();
      setTemplates(prev => prev.map(t => t.id === templateId ? updatedTemplate : t));
      
      // Update selected template if it's the one being edited
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(updatedTemplate);
      }
      
      return updatedTemplate;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update template';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [selectedTemplate]);

  // Delete template
  const deleteTemplate = useCallback(async (templateId: number): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Replace with actual API call
      const response = await fetch(`/api/email/templates/${templateId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete template');
      }
      
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      
      // Clear selected template if it's the one being deleted
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete template';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [selectedTemplate]);

  // Duplicate template
  const duplicateTemplate = useCallback(async (template: EmailTemplate): Promise<EmailTemplate> => {
    try {
      setLoading(true);
      setError(null);
      
      const duplicatedData: EmailTemplateData = {
        ...template,
        name: `${template.name} (Copy)`,
        isDefault: false,
      };
      
      const newTemplate = await createTemplate(duplicatedData);
      return newTemplate;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to duplicate template';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [createTemplate]);

  // Export template
  const exportTemplate = useCallback(async (template: EmailTemplate): Promise<void> => {
    try {
      const exportData = {
        name: template.name,
        type: template.type,
        subject: template.subject,
        htmlBody: template.htmlBody,
        textBody: template.textBody,
        availableVariables: template.availableVariables,
        metadata: {
          exportedAt: new Date(),
          version: '1.0',
          system: 'Invoice System'
        }
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.name.replace(/\s+/g, '-').toLowerCase()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export template';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Import template
  const importTemplate = useCallback(async (file: File): Promise<EmailTemplate> => {
    try {
      setLoading(true);
      setError(null);
      
      const text = await file.text();
      const importData = JSON.parse(text);
      
      // Validate imported data
      if (!importData.name || !importData.type || !importData.subject || !importData.htmlBody) {
        throw new Error('Invalid template file format');
      }
      
      const newTemplate = await createTemplate(importData);
      return newTemplate;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import template';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [createTemplate]);

  // Set default template
  const setDefaultTemplate = useCallback(async (templateId: number): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Replace with actual API call
      const response = await fetch(`/api/email/templates/${templateId}/set-default`, {
        method: 'PUT',
      });
      
      if (!response.ok) {
        throw new Error('Failed to set default template');
      }
      
      // Update templates to reflect new default
      setTemplates(prev => prev.map(t => ({
        ...t,
        isDefault: t.id === templateId
      })));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to set default template';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Select template
  const selectTemplate = useCallback((template: EmailTemplate | null) => {
    setSelectedTemplate(template);
  }, []);

  // Validate template
  const validateTemplate = useCallback(async (htmlContent: string, textContent: string): Promise<{ isValid: boolean; errors: any[]; warnings: any[]; score: number }> => {
    try {
      // TODO: Replace with actual validation API call
      const response = await fetch('/api/email/templates/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ htmlContent, textContent }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to validate template');
      }
      
      return await response.json();
    } catch (err) {
      // Return basic validation result for now
      const errors: any[] = [];
      const warnings: any[] = [];
      
      // Basic HTML validation
      if (htmlContent && !htmlContent.includes('<html>')) {
        warnings.push({ message: 'HTML content should include proper HTML structure', type: 'html' });
      }
      
      // Check for undefined variables
      const variablePattern = /\{([^}]+)\}/g;
      const foundVariables = htmlContent.match(variablePattern) || [];
      const availableVars = availableVariables.map(v => `{${v.key}}`);
      
      foundVariables.forEach(variable => {
        if (!availableVars.includes(variable)) {
          warnings.push({ message: `Undefined variable: ${variable}`, type: 'variable' });
        }
      });
      
      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        score: 100 - (errors.length * 10) - (warnings.length * 2)
      };
    }
  }, [availableVariables]);

  // Search templates
  const searchTemplates = useCallback((query: string): EmailTemplate[] => {
    if (!query.trim()) return templates;
    
    const lowerQuery = query.toLowerCase();
    return templates.filter(template =>
      template.name.toLowerCase().includes(lowerQuery) ||
      template.subject.toLowerCase().includes(lowerQuery) ||
      template.type.toLowerCase().includes(lowerQuery)
    );
  }, [templates]);

  // Filter templates by type
  const filterTemplatesByType = useCallback((type: string): EmailTemplate[] => {
    if (!type) return templates;
    return templates.filter(template => template.type === type);
  }, [templates]);

  // Get templates by type
  const getTemplatesByType = useCallback((type: string): EmailTemplate[] => {
    return templates.filter(template => template.type === type);
  }, [templates]);

  // Get template by ID
  const getTemplateById = useCallback((id: number): EmailTemplate | null => {
    return templates.find(template => template.id === id) || null;
  }, [templates]);

  // Get default template by type
  const getDefaultTemplate = useCallback((type: string): EmailTemplate | null => {
    return templates.find(template => template.type === type && template.isDefault) || null;
  }, [templates]);

  // Check if template is active
  const isTemplateActive = useCallback((templateId: number): boolean => {
    const template = getTemplateById(templateId);
    return template?.isActive || false;
  }, [getTemplateById]);

  // Get template usage count (mock implementation)
  const getTemplateUsage = useCallback((templateId: number): number => {
    // TODO: Replace with actual usage tracking
    return Math.floor(Math.random() * 100) + 1;
  }, []);

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  return {
    templates,
    selectedTemplate,
    loading,
    error,
    availableVariables,
    
    // Template operations
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    exportTemplate,
    importTemplate,
    setDefaultTemplate,
    
    // Template selection
    selectTemplate,
    
    // Validation
    validateTemplate,
    
    // Search and filtering
    searchTemplates,
    filterTemplatesByType,
    getTemplatesByType,
    
    // Utility functions
    getTemplateById,
    getDefaultTemplate,
    isTemplateActive,
    getTemplateUsage,
  };
};
