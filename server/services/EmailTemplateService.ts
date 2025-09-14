import { EmailTemplate, EmailTemplateAttributes } from '../models/EmailTemplate';
import { ValidationResult, ValidationError, ValidationWarning, AccessibilityScore, ClientCompatibility, CompiledTemplate, TemplateVariables, TemplateVariable, TemplateExport, TemplateAnalytics } from '../types/email';
import { EmailValidator } from '../utils/emailValidation';
import { Op } from 'sequelize';

export class EmailTemplateService {
  /**
   * Compile template with variables
   */
  static async compileTemplate(
    template: EmailTemplate, 
    variables: TemplateVariables
  ): Promise<CompiledTemplate> {
    try {
      let htmlContent = template.htmlBody;
      let textContent = template.textBody;
      let subject = template.subject;

      // Replace variables in content
      for (const [key, value] of Object.entries(variables)) {
        const placeholder = `{{${key}}}`;
        const safeValue = value || '';
        
        htmlContent = htmlContent.replace(new RegExp(placeholder, 'g'), safeValue);
        textContent = textContent.replace(new RegExp(placeholder, 'g'), safeValue);
        subject = subject.replace(new RegExp(placeholder, 'g'), safeValue);
      }

      return {
        html: htmlContent,
        text: textContent,
        subject: subject,
        variables: variables
      };
    } catch (error) {
      throw new Error(`Failed to compile template: ${error.message}`);
    }
  }

  /**
   * Validate template content
   */
  static async validateTemplate(
    htmlContent: string, 
    textContent: string
  ): Promise<ValidationResult> {
    try {
      const htmlValidation = EmailValidator.validateHTML(htmlContent);
      const variableValidation = EmailValidator.validateVariables(
        htmlContent + textContent, 
        await this.getAvailableVariableKeys()
      );
      const accessibility = EmailValidator.checkAccessibility(htmlContent);
      const compatibility = EmailValidator.testClientCompatibility(htmlContent);

      const errors = [
        ...htmlValidation.errors,
        ...variableValidation.errors
      ];

      const warnings = [
        ...htmlValidation.warnings,
        ...variableValidation.warnings
      ];

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        accessibility,
        compatibility
      };
    } catch (error) {
      throw new Error(`Template validation failed: ${error.message}`);
    }
  }

  /**
   * Extract variables from content
   */
  static async extractVariablesFromContent(content: string): Promise<string[]> {
    const variableRegex = /\{\{([^}]+)\}\}/g;
    const variables = new Set<string>();
    let match;

    while ((match = variableRegex.exec(content)) !== null) {
      variables.add(match[1]);
    }

    return Array.from(variables);
  }

  /**
   * Get available template variables
   */
  static async getAvailableVariables(): Promise<TemplateVariable[]> {
    return [
      // Customer variables
      { key: 'customer.name', description: 'Customer contact person name', category: 'customer' },
      { key: 'customer.company', description: 'Customer company name', category: 'customer' },
      { key: 'customer.email', description: 'Customer email address', category: 'customer' },
      { key: 'customer.phone', description: 'Customer phone number', category: 'customer' },
      { key: 'customer.address', description: 'Customer address', category: 'customer' },
      
      // Invoice variables
      { key: 'invoice.number', description: 'Invoice number', category: 'invoice' },
      { key: 'invoice.date', description: 'Invoice issue date', category: 'invoice' },
      { key: 'invoice.dueDate', description: 'Invoice due date', category: 'invoice' },
      { key: 'invoice.total', description: 'Invoice total amount', category: 'invoice' },
      { key: 'invoice.amountDue', description: 'Remaining amount due', category: 'invoice' },
      { key: 'invoice.currency', description: 'Invoice currency', category: 'invoice' },
      { key: 'invoice.notes', description: 'Invoice notes', category: 'invoice' },
      
      // Company variables
      { key: 'company.name', description: 'Your company name', category: 'company' },
      { key: 'company.email', description: 'Your company email', category: 'company' },
      { key: 'company.phone', description: 'Your company phone', category: 'company' },
      { key: 'company.website', description: 'Your company website', category: 'company' },
      { key: 'company.address', description: 'Your company address', category: 'company' },
      { key: 'company.logo', description: 'Your company logo URL', category: 'company' },
      { key: 'company.primaryColor', description: 'Your company primary color', category: 'company' },
      
      // System variables
      { key: 'paymentLink', description: 'Online payment link', category: 'system' },
      { key: 'invoiceLink', description: 'View invoice online link', category: 'system' },
      { key: 'unsubscribeLink', description: 'Unsubscribe from emails link', category: 'system' },
      { key: 'currentDate', description: 'Current date', category: 'system' },
      { key: 'currentYear', description: 'Current year', category: 'system' }
    ];
  }

  /**
   * Get available variable keys only
   */
  static async getAvailableVariableKeys(): Promise<string[]> {
    const variables = await this.getAvailableVariables();
    return variables.map(v => v.key);
  }

  /**
   * Duplicate template
   */
  static async duplicateTemplate(templateId: number): Promise<EmailTemplate> {
    try {
      const originalTemplate = await EmailTemplate.findByPk(templateId);
      if (!originalTemplate) {
        throw new Error('Template not found');
      }

      const duplicateData = {
        ...originalTemplate.toJSON(),
        id: undefined,
        name: `${originalTemplate.name} (Copy)`,
        isDefault: false,
        createdAt: undefined,
        updatedAt: undefined
      };

      delete duplicateData.id;
      delete duplicateData.createdAt;
      delete duplicateData.updatedAt;

      return await EmailTemplate.create(duplicateData);
    } catch (error) {
      throw new Error(`Failed to duplicate template: ${error.message}`);
    }
  }

  /**
   * Export template
   */
  static async exportTemplate(templateId: number): Promise<TemplateExport> {
    try {
      const template = await EmailTemplate.findByPk(templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      return {
        name: template.name,
        type: template.type,
        subject: template.subject,
        htmlBody: template.htmlBody,
        textBody: template.textBody,
        availableVariables: template.availableVariables,
        metadata: {
          exportedAt: new Date(),
          version: '1.0',
          system: 'Invo Email System'
        }
      };
    } catch (error) {
      throw new Error(`Failed to export template: ${error.message}`);
    }
  }

  /**
   * Import template
   */
  static async importTemplate(templateData: TemplateExport, userId: number): Promise<EmailTemplate> {
    try {
      // Validate imported data
      if (!templateData.name || !templateData.subject || !templateData.htmlBody) {
        throw new Error('Invalid template data');
      }

      // Check for duplicate names
      const existingTemplate = await EmailTemplate.findOne({
        where: {
          userId,
          name: templateData.name
        }
      });

      if (existingTemplate) {
        templateData.name = `${templateData.name} (Imported)`;
      }

      return await EmailTemplate.create({
        userId,
        name: templateData.name,
        type: templateData.type || 'custom',
        subject: templateData.subject,
        htmlBody: templateData.htmlBody,
        textBody: templateData.textBody || '',
        availableVariables: templateData.availableVariables || [],
        isDefault: false,
        isActive: true
      });
    } catch (error) {
      throw new Error(`Failed to import template: ${error.message}`);
    }
  }

  /**
   * Get template performance analytics
   */
  static async getTemplatePerformance(templateId: number): Promise<TemplateAnalytics> {
    try {
      const template = await EmailTemplate.findByPk(templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      // This would typically query the EmailDelivery table for actual metrics
      // For now, returning mock data structure
      return {
        templateId,
        totalSent: 0,
        totalDelivered: 0,
        totalOpened: 0,
        totalClicked: 0,
        openRate: 0,
        clickRate: 0,
        deliveryRate: 0,
        lastUsed: template.lastUsed,
        usageCount: template.usageCount,
        performance: 'good' // good, average, poor
      };
    } catch (error) {
      throw new Error(`Failed to get template performance: ${error.message}`);
    }
  }

  /**
   * Get templates with filtering
   */
  static async getTemplates(userId: number, filters?: {
    type?: string;
    isActive?: boolean;
    search?: string;
  }): Promise<EmailTemplate[]> {
    try {
      const whereClause: any = { userId };

      if (filters?.type) {
        whereClause.type = filters.type;
      }

      if (filters?.isActive !== undefined) {
        whereClause.isActive = filters.isActive;
      }

      if (filters?.search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { subject: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      return await EmailTemplate.findAll({
        where: whereClause,
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      throw new Error(`Failed to get templates: ${error.message}`);
    }
  }

  /**
   * Create new template
   */
  static async createTemplate(templateData: Partial<EmailTemplateAttributes>, userId: number): Promise<EmailTemplate> {
    try {
      // Validate template content
      const validation = await this.validateTemplate(
        templateData.htmlBody || '',
        templateData.textBody || ''
      );

      if (!validation.isValid) {
        throw new Error(`Template validation failed: ${validation.errors.map(e => e.message).join(', ')}`);
      }

      return await EmailTemplate.create({
        ...templateData,
        userId,
        isDefault: false,
        isActive: true,
        usageCount: 0
      });
    } catch (error) {
      throw new Error(`Failed to create template: ${error.message}`);
    }
  }

  /**
   * Update template
   */
  static async updateTemplate(templateId: number, updates: Partial<EmailTemplateAttributes>): Promise<EmailTemplate> {
    try {
      const template = await EmailTemplate.findByPk(templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      // Validate updated content if HTML/Text changed
      if (updates.htmlBody || updates.textBody) {
        const validation = await this.validateTemplate(
          updates.htmlBody || template.htmlBody,
          updates.textBody || template.textBody
        );

        if (!validation.isValid) {
          throw new Error(`Template validation failed: ${validation.errors.map(e => e.message).join(', ')}`);
        }
      }

      await template.update(updates);
      return template;
    } catch (error) {
      throw new Error(`Failed to update template: ${error.message}`);
    }
  }

  /**
   * Delete template
   */
  static async deleteTemplate(templateId: number): Promise<void> {
    try {
      const template = await EmailTemplate.findByPk(templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      if (template.isDefault) {
        throw new Error('Cannot delete default template');
      }

      await template.destroy();
    } catch (error) {
      throw new Error(`Failed to delete template: ${error.message}`);
    }
  }

  /**
   * Get template by ID
   */
  static async getTemplateById(templateId: number): Promise<EmailTemplate | null> {
    try {
      return await EmailTemplate.findByPk(templateId);
    } catch (error) {
      throw new Error(`Failed to get template: ${error.message}`);
    }
  }

  /**
   * Get default template for type
   */
  static async getDefaultTemplate(type: string, userId: number): Promise<EmailTemplate | null> {
    try {
      return await EmailTemplate.findOne({
        where: {
          userId,
          type,
          isDefault: true,
          isActive: true
        }
      });
    } catch (error) {
      throw new Error(`Failed to get default template: ${error.message}`);
    }
  }

  /**
   * Set template as default
   */
  static async setDefaultTemplate(templateId: number, userId: number): Promise<void> {
    try {
      const template = await EmailTemplate.findByPk(templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      if (template.userId !== userId) {
        throw new Error('Unauthorized');
      }

      // Remove default from other templates of same type
      await EmailTemplate.update(
        { isDefault: false },
        {
          where: {
            userId,
            type: template.type,
            isDefault: true
          }
        }
      );

      // Set this template as default
      await template.update({ isDefault: true });
    } catch (error) {
      throw new Error(`Failed to set default template: ${error.message}`);
    }
  }
}
