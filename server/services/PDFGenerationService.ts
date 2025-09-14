import puppeteer from 'puppeteer';
import handlebars from 'handlebars';
import path from 'path';
import fs from 'fs/promises';
import { format } from 'date-fns';

// Import types from existing models
import { InvoiceAttributes } from '../models/Invoice';
import { CustomerAttributes } from '../models/Customer';
import { InvoiceItemAttributes } from '../models/InvoiceItem';
import { 
  TemplateCustomization, 
  TemplateMetadata, 
  TemplateRenderOptions,
  InvoiceTemplateData,
  PAPER_SIZES,
  QUALITY_OPTIONS,
  DEFAULT_TEMPLATE_CUSTOMIZATIONS
} from '../types/template';

// PDF Generation Options Interface
export interface PDFGenerationOptions {
  templateName: string;
  data: InvoicePDFData;
  customization?: TemplateCustomization;
  format?: keyof typeof PAPER_SIZES;
  quality?: keyof typeof QUALITY_OPTIONS;
  includeWatermark?: boolean;
  outputPath?: string;
}

// Invoice PDF Data Interface
export interface InvoicePDFData {
  invoice: InvoiceAttributes;
  customer: CustomerAttributes;
  company: CompanyProfile;
  lineItems: InvoiceItemAttributes[];
  calculations: InvoiceCalculations;
}

// Company Profile Interface
export interface CompanyProfile {
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  taxNumber?: string;
  paymentTerms?: string;
}

// Invoice Calculations Interface
export interface InvoiceCalculations {
  subtotal: number;
  discountAmount: number;
  discountPercentage: number;
  taxAmount: number;
  taxPercentage: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
}

// Invoice Template Interface
export interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  htmlTemplate: string;
  cssStyles: string;
  metadata: TemplateMetadata;
}

// PDF Generation Result Interface
export interface PDFGenerationResult {
  success: boolean;
  pdfBuffer?: Buffer;
  htmlPreview?: string;
  error?: string;
  metadata?: {
    size: number;
    pages: number;
    generationTime: number;
    template: string;
    quality: string;
  };
}

/**
 * Professional PDF Generation Service for Invoices
 * Uses Puppeteer for high-quality PDF generation and Handlebars for templating
 */
export class PDFGenerationService {
  private static browser: puppeteer.Browser | null = null;
  private static isInitialized = false;
  private static templates: Map<string, InvoiceTemplate> = new Map();
  private static customTemplatesPath = path.join(__dirname, '../templates/custom');
  private static builtInTemplatesPath = path.join(__dirname, '../templates/built-in');

  /**
   * Initialize the PDF service and browser instance
   */
  static async initialize(): Promise<void> {
    try {
      if (this.isInitialized) return;

      // Initialize browser
      await this.initializeBrowser();
      
      // Load built-in templates
      await this.loadBuiltInTemplates();
      
      // Load custom templates
      await this.loadCustomTemplates();
      
      // Register Handlebars helpers
      this.registerHandlebarsHelpers();
      
      this.isInitialized = true;
      console.log('PDF Generation Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize PDF Generation Service:', error);
      throw error;
    }
  }

  /**
   * Generate PDF invoice from template and data
   */
  static async generateInvoicePDF(options: PDFGenerationOptions): Promise<PDFGenerationResult> {
    const startTime = Date.now();
    
    try {
      // Ensure service is initialized
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Validate options
      this.validatePDFOptions(options);

      // Get template
      const template = this.getTemplate(options.templateName);
      if (!template) {
        throw new Error(`Template '${options.templateName}' not found`);
      }

      // Prepare data for template
      const templateData = this.prepareTemplateData(options.data, options.customization);

      // Compile template
      const html = await this.compileTemplate(template, templateData, options.customization);

      // Generate PDF
      const pdfBuffer = await this.generatePDF(html, options);

      // Calculate metadata
      const metadata = {
        size: pdfBuffer.length,
        pages: await this.getPageCount(pdfBuffer),
        generationTime: Date.now() - startTime,
        template: options.templateName,
        quality: options.quality || 'standard'
      };

      // Save to file if output path specified
      if (options.outputPath) {
        await fs.writeFile(options.outputPath, pdfBuffer);
      }

      return {
        success: true,
        pdfBuffer,
        metadata
      };

    } catch (error) {
      console.error('PDF generation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Get HTML preview of invoice template
   */
  static async getHTMLPreview(options: PDFGenerationOptions): Promise<string> {
    try {
      const template = this.getTemplate(options.templateName);
      if (!template) {
        throw new Error(`Template '${options.templateName}' not found`);
      }

      const templateData = this.prepareTemplateData(options.data, options.customization);
      return await this.compileTemplate(template, templateData, options.customization);

    } catch (error) {
      console.error('HTML preview generation failed:', error);
      throw error;
    }
  }

  /**
   * Get available templates
   */
  static async getAvailableTemplates(): Promise<InvoiceTemplate[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }
    
    return Array.from(this.templates.values());
  }

  /**
   * Save custom template
   */
  static async saveCustomTemplate(
    name: string, 
    html: string, 
    css: string, 
    metadata: Partial<TemplateMetadata>
  ): Promise<void> {
    try {
      // Ensure custom templates directory exists
      await fs.mkdir(this.customTemplatesPath, { recursive: true });

      const template: InvoiceTemplate = {
        id: `custom-${Date.now()}`,
        name,
        description: metadata.description || 'Custom template',
        category: 'custom',
        htmlTemplate: html,
        cssStyles: css,
        metadata: {
          id: `custom-${Date.now()}`,
          name,
          description: metadata.description || 'Custom template',
          category: 'custom',
          version: '1.0.0',
          author: metadata.author || 'User',
          lastModified: new Date(),
          isDefault: false,
          isCustom: true
        }
      };

      // Save template files
      const templateDir = path.join(this.customTemplatesPath, template.id);
      await fs.mkdir(templateDir, { recursive: true });
      
      await fs.writeFile(path.join(templateDir, 'template.html'), html);
      await fs.writeFile(path.join(templateDir, 'styles.css'), css);
      await fs.writeFile(path.join(templateDir, 'metadata.json'), JSON.stringify(template.metadata, null, 2));

      // Add to templates map
      this.templates.set(template.id, template);

      console.log(`Custom template '${name}' saved successfully`);
    } catch (error) {
      console.error('Failed to save custom template:', error);
      throw error;
    }
  }

  /**
   * Delete custom template
   */
  static async deleteCustomTemplate(templateId: string): Promise<void> {
    try {
      const template = this.templates.get(templateId);
      if (!template || template.category !== 'custom') {
        throw new Error('Template not found or not a custom template');
      }

      // Remove from templates map
      this.templates.delete(templateId);

      // Delete template files
      const templateDir = path.join(this.customTemplatesPath, templateId);
      await fs.rm(templateDir, { recursive: true, force: true });

      console.log(`Custom template '${template.name}' deleted successfully`);
    } catch (error) {
      console.error('Failed to delete custom template:', error);
      throw error;
    }
  }

  /**
   * Close browser instance
   */
  static async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.isInitialized = false;
      console.log('PDF Generation Service browser closed');
    }
  }

  // Private methods

  private static async initializeBrowser(): Promise<void> {
    if (this.browser) return;

    this.browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    });

    console.log('Puppeteer browser initialized');
  }

  private static async loadBuiltInTemplates(): Promise<void> {
    try {
      // Load modern template
      const modernTemplate = await this.loadTemplateFromFiles('modern');
      this.templates.set('modern', modernTemplate);

      // Load classic template
      const classicTemplate = await this.loadTemplateFromFiles('classic');
      this.templates.set('classic', classicTemplate);

      // Load minimal template
      const minimalTemplate = await this.loadTemplateFromFiles('minimal');
      this.templates.set('minimal', minimalTemplate);

      console.log('Built-in templates loaded successfully');
    } catch (error) {
      console.warn('Some built-in templates failed to load:', error);
    }
  }

  private static async loadCustomTemplates(): Promise<void> {
    try {
      const customDirs = await fs.readdir(this.customTemplatesPath);
      
      for (const dir of customDirs) {
        try {
          const template = await this.loadTemplateFromFiles(dir, true);
          this.templates.set(template.id, template);
        } catch (error) {
          console.warn(`Failed to load custom template ${dir}:`, error);
        }
      }

      console.log('Custom templates loaded successfully');
    } catch (error) {
      // Custom templates directory might not exist yet
      console.log('No custom templates found');
    }
  }

  private static async loadTemplateFromFiles(
    templateName: string, 
    isCustom: boolean = false
  ): Promise<InvoiceTemplate> {
    const basePath = isCustom ? this.customTemplatesPath : this.builtInTemplatesPath;
    const templatePath = path.join(basePath, templateName);

    const [html, css, metadata] = await Promise.all([
      fs.readFile(path.join(templatePath, 'template.html'), 'utf-8'),
      fs.readFile(path.join(templatePath, 'styles.css'), 'utf-8'),
      fs.readFile(path.join(templatePath, 'metadata.json'), 'utf-8').then(JSON.parse)
    ]);

    return {
      id: templateName,
      name: metadata.name || templateName,
      description: metadata.description || `${templateName} template`,
      category: metadata.category || 'custom',
      htmlTemplate: html,
      cssStyles: css,
      metadata
    };
  }

  private static registerHandlebarsHelpers(): void {
    // Date formatting helper
    handlebars.registerHelper('formatDate', function(date: Date, format: string) {
      if (!date) return '';
      return formatDate(date, format);
    });

    // Currency formatting helper
    handlebars.registerHelper('formatCurrency', function(amount: number, currency: string = 'USD') {
      if (typeof amount !== 'number') return '0.00';
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
      }).format(amount);
    });

    // Number formatting helper
    handlebars.registerHelper('formatNumber', function(num: number, decimals: number = 2) {
      if (typeof num !== 'number') return '0';
      return num.toFixed(decimals);
    });

    // Conditional helper
    handlebars.registerHelper('ifEquals', function(arg1: any, arg2: any, options: any) {
      return arg1 === arg2 ? options.fn(this) : options.inverse(this);
    });

    // Math helpers
    handlebars.registerHelper('add', function(a: number, b: number) {
      return a + b;
    });

    handlebars.registerHelper('multiply', function(a: number, b: number) {
      return a * b;
    });

    // Array helpers
    handlebars.registerHelper('eachWithIndex', function(array: any[], options: any) {
      if (!array || !Array.isArray(array)) return '';
      
      let result = '';
      for (let i = 0; i < array.length; i++) {
        result += options.fn({ ...array[i], index: i + 1 });
      }
      return result;
    });
  }

  private static validatePDFOptions(options: PDFGenerationOptions): void {
    if (!options.templateName) {
      throw new Error('Template name is required');
    }
    if (!options.data) {
      throw new Error('Invoice data is required');
    }
    if (!options.data.invoice || !options.data.customer || !options.data.company) {
      throw new Error('Invoice, customer, and company data are required');
    }
  }

  private static getTemplate(templateName: string): InvoiceTemplate | undefined {
    return this.templates.get(templateName);
  }

  private static prepareTemplateData(
    data: InvoicePDFData, 
    customization?: TemplateCustomization
  ): InvoiceTemplateData {
    const { invoice, customer, company, lineItems, calculations } = data;

    return {
      // Company information
      companyName: company.name,
      companyAddress: company.address,
      companyCity: company.city,
      companyState: company.state,
      companyPostalCode: company.postalCode,
      companyPhone: company.phone,
      companyEmail: company.email,
      companyLogo: company.logoUrl,
      companyInitials: company.name.split(' ').map(word => word[0]).join('').toUpperCase(),
      companyTaxNumber: company.taxNumber,
      
      // Customer information
      customerName: customer.contactPerson,
      customerCompany: customer.companyName,
      customerAddress: customer.billingAddressLine1 || '',
      customerCity: customer.billingCity || '',
      customerState: customer.billingState || '',
      customerPostalCode: customer.billingPostalCode || '',
      customerCountry: customer.billingCountry || '',
      
      // Invoice details
      invoiceNumber: invoice.invoiceNumber,
      issueDate: format(invoice.issueDate, 'MMM dd, yyyy'),
      dueDate: format(invoice.dueDate, 'MMM dd, yyyy'),
      paymentTerms: customer.paymentTerms ? `${customer.paymentTerms} days` : undefined,
      status: invoice.status,
      
      // Line items
      lineItems: lineItems.map(item => ({
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        amount: Number(item.lineTotal),
        tax: Number(item.taxAmount)
      })),
      
      // Financial calculations
      subtotal: calculations.subtotal,
      discountAmount: calculations.discountAmount,
      taxRate: calculations.taxPercentage,
      taxAmount: calculations.taxAmount,
      total: calculations.totalAmount,
      
      // Additional content
      notes: invoice.notes,
      termsAndConditions: invoice.termsConditions,
      
      // Template display options
      showLogo: !!company.logoUrl,
      showCompanyInfo: true,
      showTaxNumber: customization?.showTaxNumber ?? true,
      showPaymentTerms: customization?.showPaymentTerms ?? true
    };
  }

  private static async compileTemplate(
    template: InvoiceTemplate, 
    data: InvoiceTemplateData, 
    customization?: TemplateCustomization
  ): Promise<string> {
    try {
      // Merge default customization with provided customization
      const finalCustomization = {
        ...DEFAULT_TEMPLATE_CUSTOMIZATIONS[template.category as keyof typeof DEFAULT_TEMPLATE_CUSTOMIZATIONS],
        ...customization
      };

      // Compile Handlebars template
      const compiledTemplate = handlebars.compile(template.htmlTemplate);
      
      // Apply customization to CSS
      let css = template.cssStyles;
      if (finalCustomization.customCSS) {
        css += `\n${finalCustomization.customCSS}`;
      }

      // Generate HTML with data and customization
      const html = compiledTemplate({
        ...data,
        customization: finalCustomization,
        css: css
      });

      return html;
    } catch (error) {
      console.error('Template compilation failed:', error);
      throw new Error(`Failed to compile template: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async generatePDF(html: string, options: PDFGenerationOptions): Promise<Buffer> {
    if (!this.browser) {
      throw new Error('Browser not initialized');
    }

    const page = await this.browser.newPage();
    
    try {
      // Set content
      await page.setContent(html, { waitUntil: 'networkidle0' });

      // Configure PDF options
      const pdfOptions: puppeteer.PDFOptions = {
        format: options.format || 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '20mm',
          bottom: '20mm',
          left: '20mm'
        }
      };

      // Add quality-specific options
      if (options.quality === 'high') {
        pdfOptions.preferCSSPageSize = true;
        pdfOptions.displayHeaderFooter = false;
      }

      // Generate PDF
      const pdfBuffer = await page.pdf(pdfOptions);
      
      return pdfBuffer;
    } finally {
      await page.close();
    }
  }

  private static async getPageCount(pdfBuffer: Buffer): Promise<number> {
    // This is a simplified page count estimation
    // In a production environment, you might want to use a proper PDF library
    return 1;
  }
}

// Export default instance
export default PDFGenerationService;
