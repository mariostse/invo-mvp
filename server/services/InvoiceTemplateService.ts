import Handlebars from 'handlebars';
import fs from 'fs/promises';
import path from 'path';
import { Invoice, Customer } from '../models';
import { InvoiceTemplate, TemplateCustomization, InvoiceTemplateData } from '../types/template';

export class InvoiceTemplateService {
  private static templates: Map<string, InvoiceTemplate> = new Map();
  private static compiledTemplates: Map<string, HandlebarsTemplateDelegate> = new Map();
  private static customTemplatesPath = path.join(__dirname, '../templates/custom');

  // Initialize built-in templates
  static async initialize(): Promise<void> {
    try {
      // Load built-in templates
      const builtInTemplates = await this.loadBuiltInTemplates();
      builtInTemplates.forEach(template => {
        this.templates.set(template.id, template);
      });

      // Load custom templates
      await this.loadCustomTemplates();

      // Register custom Handlebars helpers
      this.registerHelpers();

      console.log(`InvoiceTemplateService initialized with ${this.templates.size} templates`);
    } catch (error) {
      console.error('Error initializing InvoiceTemplateService:', error);
      throw error;
    }
  }

  // Load built-in templates
  private static async loadBuiltInTemplates(): Promise<InvoiceTemplate[]> {
    const templates: InvoiceTemplate[] = [
      {
        id: 'modern',
        name: 'Modern',
        category: 'modern',
        description: 'Clean, contemporary design with modern green color scheme and rounded elements',
        thumbnail: '/templates/modern-thumbnail.png',
        htmlPath: path.join(__dirname, '../templates/modern.html'),
        customizations: {
          primaryColor: '#10b981',
          secondaryColor: '#059669',
          backgroundColor: '#ffffff',
          fontFamily: 'inter',
          logoPosition: 'left',
          showTaxNumber: true,
          showPaymentTerms: true
        }
      },
      {
        id: 'classic',
        name: 'Classic',
        category: 'classic',
        description: 'Traditional business layout with formal typography and professional green accents',
        thumbnail: '/templates/classic-thumbnail.png',
        htmlPath: path.join(__dirname, '../templates/classic.html'),
        customizations: {
          primaryColor: '#10b981',
          secondaryColor: '#059669',
          backgroundColor: '#ffffff',
          fontFamily: 'roboto',
          logoPosition: 'center',
          showTaxNumber: true,
          showPaymentTerms: true
        }
      },
      {
        id: 'minimal',
        name: 'Minimal',
        category: 'minimal',
        description: 'Ultra-clean design with lots of white space and subtle green highlights',
        thumbnail: '/templates/minimal-thumbnail.png',
        htmlPath: path.join(__dirname, '../templates/minimal.html'),
        customizations: {
          primaryColor: '#10b981',
          secondaryColor: '#059669',
          backgroundColor: '#ffffff',
          fontFamily: 'open-sans',
          logoPosition: 'left',
          showTaxNumber: false,
          showPaymentTerms: true
        }
      }
    ];

    // Load HTML content for each template
    for (const template of templates) {
      try {
        template.html = await fs.readFile(template.htmlPath, 'utf-8');
      } catch (error) {
        console.error(`Error loading template ${template.id}:`, error);
      }
    }

    return templates;
  }

  // Load custom templates from filesystem
  private static async loadCustomTemplates(): Promise<void> {
    try {
      if (!await this.directoryExists(this.customTemplatesPath)) {
        await fs.mkdir(this.customTemplatesPath, { recursive: true });
        return;
      }

      const files = await fs.readdir(this.customTemplatesPath);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      for (const file of jsonFiles) {
        try {
          const templatePath = path.join(this.customTemplatesPath, file);
          const templateData = await fs.readFile(templatePath, 'utf-8');
          const template: InvoiceTemplate = JSON.parse(templateData);
          
          this.templates.set(template.id, template);
        } catch (error) {
          console.error(`Error loading custom template ${file}:`, error);
        }
      }
    } catch (error) {
      console.error('Error loading custom templates:', error);
    }
  }

  // Register custom Handlebars helpers
  private static registerHelpers(): void {
    // Currency formatting helper
    Handlebars.registerHelper('formatCurrency', function(amount: number, currency: string = 'USD') {
      if (typeof amount !== 'number') return '0.00';
      
      const symbols: { [key: string]: string } = {
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'CAD': 'C$',
        'AUD': 'A$',
        'JPY': '¥'
      };
      
      const symbol = symbols[currency] || '$';
      return `${symbol}${amount.toFixed(2)}`;
    });

    // Date formatting helper
    Handlebars.registerHelper('formatDate', function(date: Date | string, format: string = 'long') {
      if (!date) return '';
      
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) return '';
      
      const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: format === 'short' ? 'short' : 'long',
        day: 'numeric'
      };
      
      return dateObj.toLocaleDateString('en-US', options);
    });

    // Address formatting helper
    Handlebars.registerHelper('formatAddress', function(address: any) {
      if (!address) return '';
      
      const parts = [
        address.street,
        address.city,
        address.state,
        address.postalCode,
        address.country
      ].filter(Boolean);
      
      return parts.join(', ');
    });

    // Phone formatting helper
    Handlebars.registerHelper('formatPhone', function(phone: string) {
      if (!phone) return '';
      
      // Basic phone formatting - can be enhanced with libphonenumber-js
      const cleaned = phone.replace(/\D/g, '');
      if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
      }
      return phone;
    });

    // Conditional helper for showing/hiding sections
    Handlebars.registerHelper('ifShow', function(condition: boolean, options: any) {
      return condition ? options.fn(this) : options.inverse(this);
    });

    // Math helper for calculations
    Handlebars.registerHelper('math', function(lvalue: number, operator: string, rvalue: number) {
      switch (operator) {
        case '+': return lvalue + rvalue;
        case '-': return lvalue - rvalue;
        case '*': return lvalue * rvalue;
        case '/': return lvalue / rvalue;
        case '%': return lvalue % rvalue;
        default: return lvalue;
      }
    });

    // Array length helper
    Handlebars.registerHelper('length', function(array: any[]) {
      return array ? array.length : 0;
    });

    // Safe string helper
    Handlebars.registerHelper('safe', function(str: string) {
      return new Handlebars.SafeString(str);
    });
  }

  // Get all available templates
  static async getAvailableTemplates(req: any, res: any): Promise<void> {
    try {
      const templates = Array.from(this.templates.values()).map(template => ({
        id: template.id,
        name: template.name,
        category: template.category,
        description: template.description,
        thumbnail: template.thumbnail,
        customizations: template.customizations
      }));

      res.json({ templates });
    } catch (error) {
      console.error('Error getting templates:', error);
      res.status(500).json({ error: 'Failed to get templates' });
    }
  }

  // Get specific template
  static async getTemplate(req: any, res: any): Promise<void> {
    try {
      const { id } = req.params;
      const template = this.templates.get(id);
      
      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }
      
      res.json({ template });
    } catch (error) {
      console.error('Error getting template:', error);
      res.status(500).json({ error: 'Failed to get template' });
    }
  }

  // Create custom template
  static async createCustomTemplate(req: any, res: any): Promise<void> {
    try {
      const { name, category, description, html, customizations } = req.body;
      
      if (!name || !category || !html) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const template: InvoiceTemplate = {
        id: `custom-${Date.now()}`,
        name,
        category,
        description,
        thumbnail: '/templates/custom-thumbnail.png',
        html,
        customizations: customizations || {},
        isCustom: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Save template to filesystem
      await this.saveCustomTemplate(template);
      
      // Add to memory
      this.templates.set(template.id, template);
      
      res.status(201).json({ template });
    } catch (error) {
      console.error('Error creating custom template:', error);
      res.status(500).json({ error: 'Failed to create template' });
    }
  }

  // Update custom template
  static async updateCustomTemplate(req: any, res: any): Promise<void> {
    try {
      const { id } = req.params;
      const template = this.templates.get(id);
      
      if (!template || !template.isCustom) {
        return res.status(404).json({ error: 'Custom template not found' });
      }
      
      const updates = req.body;
      const updatedTemplate = { ...template, ...updates, updatedAt: new Date() };
      
      // Save updated template
      await this.saveCustomTemplate(updatedTemplate);
      
      // Update in memory
      this.templates.set(id, updatedTemplate);
      
      res.json({ template: updatedTemplate });
    } catch (error) {
      console.error('Error updating template:', error);
      res.status(500).json({ error: 'Failed to update template' });
    }
  }

  // Delete custom template
  static async deleteCustomTemplate(req: any, res: any): Promise<void> {
    try {
      const { id } = req.params;
      const template = this.templates.get(id);
      
      if (!template || !template.isCustom) {
        return res.status(404).json({ error: 'Custom template not found' });
      }
      
      // Remove from filesystem
      await this.deleteCustomTemplateFile(id);
      
      // Remove from memory
      this.templates.delete(id);
      
      res.json({ message: 'Template deleted successfully' });
    } catch (error) {
      console.error('Error deleting template:', error);
      res.status(500).json({ error: 'Failed to delete template' });
    }
  }

  // Render template with data
  static async renderTemplate(
    invoice: Invoice,
    template: InvoiceTemplate,
    customizations: TemplateCustomization = {}
  ): Promise<string> {
    try {
      // Get or compile template
      let compiledTemplate = this.compiledTemplates.get(template.id);
      
      if (!compiledTemplate) {
        compiledTemplate = Handlebars.compile(template.html);
        this.compiledTemplates.set(template.id, compiledTemplate);
      }
      
      // Prepare template data
      const templateData = await this.prepareTemplateData(invoice, template, customizations);
      
      // Render template
      return compiledTemplate(templateData);
    } catch (error) {
      console.error('Error rendering template:', error);
      throw new Error('Failed to render template');
    }
  }

  // Prepare data for template rendering
  private static async prepareTemplateData(
    invoice: Invoice,
    template: InvoiceTemplate,
    customizations: TemplateCustomization
  ): Promise<InvoiceTemplateData> {
    // Merge template customizations with user customizations
    const finalCustomizations = { ...template.customizations, ...customizations };
    
    // Calculate totals
    const calculations = await invoice.calculateTotals();
    
    return {
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        referenceNumber: invoice.referenceNumber,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        status: invoice.status,
        paymentStatus: invoice.paymentStatus,
        subtotal: calculations.subtotal,
        discount: calculations.discount,
        tax: calculations.tax,
        total: calculations.total,
        currency: invoice.currency,
        notes: invoice.notes,
        terms: invoice.terms,
        lineItems: invoice.lineItems || []
      },
      customer: invoice.customer,
      company: invoice.user, // Assuming user has company info
      customizations: finalCustomizations,
      generatedAt: new Date(),
      watermark: invoice.status === 'draft' ? 'DRAFT' : undefined
    };
  }

  // Save custom template to filesystem
  private static async saveCustomTemplate(template: InvoiceTemplate): Promise<void> {
    const filePath = path.join(this.customTemplatesPath, `${template.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(template, null, 2));
  }

  // Delete custom template file
  private static async deleteCustomTemplateFile(templateId: string): Promise<void> {
    const filePath = path.join(this.customTemplatesPath, `${templateId}.json`);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Error deleting template file ${templateId}:`, error);
    }
  }

  // Check if directory exists
  private static async directoryExists(dirPath: string): Promise<boolean> {
    try {
      await fs.access(dirPath);
      return true;
    } catch {
      return false;
    }
  }

  // Get template by ID (for internal use)
  static async getTemplateById(id: string): Promise<InvoiceTemplate | null> {
    return this.templates.get(id) || null;
  }

  // Clear compiled templates cache (for development)
  static clearCache(): void {
    this.compiledTemplates.clear();
  }
}
