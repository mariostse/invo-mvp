import { useState, useEffect, useCallback } from 'react';
import { InvoiceTemplate, TemplateCustomization } from '../components/templates';
import TemplateService from '../services/TemplateService';

interface UseTemplateManagementReturn {
  templates: InvoiceTemplate[];
  customTemplates: InvoiceTemplate[];
  isLoading: boolean;
  error: string | null;
  selectedTemplate: InvoiceTemplate | null;
  
  // Actions
  loadTemplates: () => Promise<void>;
  loadCustomTemplates: () => Promise<void>;
  selectTemplate: (template: InvoiceTemplate) => void;
  saveCustomTemplate: (templateData: {
    baseTemplateId: string;
    name: string;
    description: string;
    customization: TemplateCustomization;
  }) => Promise<InvoiceTemplate>;
  updateCustomTemplate: (templateId: string, templateData: Partial<InvoiceTemplate>) => Promise<InvoiceTemplate>;
  deleteCustomTemplate: (templateId: string) => Promise<void>;
  setDefaultTemplate: (templateId: string) => Promise<InvoiceTemplate>;
  createTemplateFromCustomization: (customization: any, name: string, description: string) => Promise<InvoiceTemplate>;
  applyCustomization: (templateId: string, customization: TemplateCustomization) => Promise<any>;
  getTemplatePreview: (templateId: string, customization: TemplateCustomization, invoiceId?: string) => Promise<any>;
  
  // State management
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useTemplateManagement = (): UseTemplateManagementReturn => {
  const [templates, setTemplates] = useState<InvoiceTemplate[]>([]);
  const [customTemplates, setCustomTemplates] = useState<InvoiceTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplate | null>(null);

  // Load all templates
  const loadTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const allTemplates = await TemplateService.getAllTemplates();
      setTemplates(allTemplates);
      
      // Set first template as selected if none selected
      if (!selectedTemplate && allTemplates.length > 0) {
        setSelectedTemplate(allTemplates[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setIsLoading(false);
    }
  }, [selectedTemplate]);

  // Load custom templates
  const loadCustomTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const custom = await TemplateService.getCustomTemplates();
      setCustomTemplates(custom);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load custom templates');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Select template
  const selectTemplate = useCallback((template: InvoiceTemplate) => {
    setSelectedTemplate(template);
  }, []);

  // Save custom template
  const saveCustomTemplate = useCallback(async (templateData: {
    baseTemplateId: string;
    name: string;
    description: string;
    customization: TemplateCustomization;
  }) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const newTemplate = await TemplateService.saveCustomTemplate(templateData);
      
      // Add to custom templates
      setCustomTemplates(prev => [newTemplate, ...prev]);
      
      // Add to all templates
      setTemplates(prev => [newTemplate, ...prev]);
      
      return newTemplate;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save custom template');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update custom template
  const updateCustomTemplate = useCallback(async (templateId: string, templateData: Partial<InvoiceTemplate>) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const updatedTemplate = await TemplateService.updateCustomTemplate(templateId, templateData);
      
      // Update in custom templates
      setCustomTemplates(prev => prev.map(t => t.id === templateId ? updatedTemplate : t));
      
      // Update in all templates
      setTemplates(prev => prev.map(t => t.id === templateId ? updatedTemplate : t));
      
      // Update selected template if it's the one being updated
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(updatedTemplate);
      }
      
      return updatedTemplate;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update custom template');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [selectedTemplate]);

  // Delete custom template
  const deleteCustomTemplate = useCallback(async (templateId: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await TemplateService.deleteCustomTemplate(templateId);
      
      // Remove from custom templates
      setCustomTemplates(prev => prev.filter(t => t.id !== templateId));
      
      // Remove from all templates
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      
      // Clear selected template if it's the one being deleted
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete custom template');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [selectedTemplate]);

  // Set default template
  const setDefaultTemplate = useCallback(async (templateId: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const updatedTemplate = await TemplateService.setDefaultTemplate(templateId);
      
      // Update templates to reflect default status
      setTemplates(prev => prev.map(t => ({
        ...t,
        isDefault: t.id === templateId
      })));
      
      setCustomTemplates(prev => prev.map(t => ({
        ...t,
        isDefault: t.id === templateId
      })));
      
      return updatedTemplate;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set default template');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create template from customization
  const createTemplateFromCustomization = useCallback(async (customization: any, name: string, description: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const newTemplate = await TemplateService.createTemplateFromCustomization(customization, name, description);
      
      // Add to custom templates
      setCustomTemplates(prev => [newTemplate, ...prev]);
      
      // Add to all templates
      setTemplates(prev => [newTemplate, ...prev]);
      
      return newTemplate;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create template from customization');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Apply customization
  const applyCustomization = useCallback(async (templateId: string, customization: TemplateCustomization) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await TemplateService.applyCustomization(templateId, customization);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply customization');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get template preview
  const getTemplatePreview = useCallback(async (templateId: string, customization: TemplateCustomization, invoiceId?: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await TemplateService.getTemplatePreview(templateId, customization, invoiceId);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate template preview');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
    loadCustomTemplates();
  }, [loadTemplates, loadCustomTemplates]);

  return {
    templates,
    customTemplates,
    isLoading,
    error,
    selectedTemplate,
    
    // Actions
    loadTemplates,
    loadCustomTemplates,
    selectTemplate,
    saveCustomTemplate,
    updateCustomTemplate,
    deleteCustomTemplate,
    setDefaultTemplate,
    createTemplateFromCustomization,
    applyCustomization,
    getTemplatePreview,
    
    // State management
    setError,
    clearError
  };
};

export default useTemplateManagement;
