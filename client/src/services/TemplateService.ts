import { InvoiceTemplate, TemplateCustomization } from '../components/templates';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Template API service
export class TemplateService {
  // Get all available templates
  static async getAllTemplates(): Promise<InvoiceTemplate[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch templates');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching templates:', error);
      throw error;
    }
  }

  // Get user's custom templates
  static async getCustomTemplates(): Promise<InvoiceTemplate[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/custom`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch custom templates');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching custom templates:', error);
      throw error;
    }
  }

  // Get template customization options
  static async getCustomizationOptions(templateId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/customization/${templateId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch customization options');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching customization options:', error);
      throw error;
    }
  }

  // Apply customization and preview
  static async applyCustomization(templateId: string, customization: TemplateCustomization): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/customize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          templateId,
          customization
        })
      });

      if (!response.ok) {
        throw new Error('Failed to apply customization');
      }

      return await response.json();
    } catch (error) {
      console.error('Error applying customization:', error);
      throw error;
    }
  }

  // Save custom template
  static async saveCustomTemplate(templateData: {
    baseTemplateId: string;
    name: string;
    description: string;
    customization: TemplateCustomization;
  }): Promise<InvoiceTemplate> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/save-custom`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(templateData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save custom template');
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving custom template:', error);
      throw error;
    }
  }

  // Update custom template
  static async updateCustomTemplate(templateId: string, templateData: Partial<InvoiceTemplate>): Promise<InvoiceTemplate> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/custom/${templateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(templateData)
      });

      if (!response.ok) {
        throw new Error('Failed to update custom template');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating custom template:', error);
      throw error;
    }
  }

  // Delete custom template
  static async deleteCustomTemplate(templateId: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/custom/${templateId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete custom template');
      }
    } catch (error) {
      console.error('Error deleting custom template:', error);
      throw error;
    }
  }

  // Set default template
  static async setDefaultTemplate(templateId: string): Promise<InvoiceTemplate> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/default/${templateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to set default template');
      }

      return await response.json();
    } catch (error) {
      console.error('Error setting default template:', error);
      throw error;
    }
  }

  // Get template preview
  static async getTemplatePreview(templateId: string, customization: TemplateCustomization, invoiceId?: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/templates/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          templateId,
          customization,
          invoiceId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate template preview');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating template preview:', error);
      throw error;
    }
  }

  // Create template from customization
  static async createTemplateFromCustomization(customization: any, templateName: string, templateDescription: string): Promise<InvoiceTemplate> {
    try {
      // This would typically involve creating a new template based on the current customization
      // For now, we'll create a basic template structure
      const templateData = {
        baseTemplateId: 'modern-01', // Default base template
        name: templateName,
        description: templateDescription,
        customization: {
          colors: {
            primary: customization.primaryColor || '#2563eb',
            secondary: customization.secondaryColor || '#64748b',
            accent: '#f59e0b',
            background: '#ffffff'
          },
          typography: {
            fontFamily: customization.fontFamily || 'inter',
            fontSize: 'medium',
            lineHeight: 1.5
          },
          layout: {
            spacing: 'normal',
            alignment: 'left',
            sections: [
              'showLogo',
              'showCompanyInfo',
              'showCustomerInfo',
              'showInvoiceDetails',
              'showLineItems',
              'showTotals',
              'showNotes',
              'showTerms',
              'showFooter'
            ]
          }
        }
      };

      return await this.saveCustomTemplate(templateData);
    } catch (error) {
      console.error('Error creating template from customization:', error);
      throw error;
    }
  }
}

export default TemplateService;
