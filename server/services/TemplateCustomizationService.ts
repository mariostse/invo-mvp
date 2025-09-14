import Handlebars from 'handlebars';
import puppeteer from 'puppeteer';
import { InvoiceTemplate, CompanyProfile } from '../models';
import { 
  TemplateCustomization, 
  TemplateCustomizationResult, 
  TemplatePreviewData,
  SaveCustomTemplateRequest 
} from '../types/template';

export class TemplateCustomizationService {
  private static browser: puppeteer.Browser | null = null;

  /**
   * Initialize the service and launch browser for preview generation
   */
  static async initialize(): Promise<void> {
    try {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      console.log('TemplateCustomizationService initialized with browser');
    } catch (error) {
      console.error('Failed to initialize TemplateCustomizationService:', error);
      throw error;
    }
  }

  /**
   * Apply customization to a template
   */
  static async applyCustomization(
    templateHtml: string,
    templateCss: string,
    customization: TemplateCustomization
  ): Promise<TemplateCustomizationResult> {
    try {
      // Compile the template with Handlebars
      const template = Handlebars.compile(templateHtml);
      
      // Prepare template data with customization
      const templateData = {
        customization,
        css: this.generateCustomCSS(templateCss, customization)
      };

      // Render the customized HTML
      const html = template(templateData);

      // Generate preview image
      const previewImage = await this.generatePreviewImage(html, templateData.css);

      return {
        html,
        css: templateData.css,
        previewImage
      };
    } catch (error) {
      console.error('Error applying customization:', error);
      throw new Error('Failed to apply template customization');
    }
  }

  /**
   * Generate preview image from HTML
   */
  static async generatePreviewImage(
    html: string,
    css: string
  ): Promise<Buffer> {
    if (!this.browser) {
      throw new Error('Browser not initialized');
    }

    try {
      const page = await this.browser.newPage();
      
      // Set viewport for consistent preview
      await page.setViewport({ width: 800, height: 1000 });
      
      // Inject HTML and CSS
      await page.setContent(`
        <!DOCTYPE html>
        <html>
          <head>
            <style>${css}</style>
          </head>
          <body>${html}</body>
        </html>
      `);

      // Wait for content to render
      await page.waitForTimeout(1000);

      // Generate screenshot
      const screenshot = await page.screenshot({
        type: 'png',
        fullPage: true,
        quality: 80
      });

      await page.close();
      return screenshot as Buffer;
    } catch (error) {
      console.error('Error generating preview image:', error);
      throw new Error('Failed to generate preview image');
    }
  }

  /**
   * Save a custom template
   */
  static async saveCustomTemplate(
    userId: number,
    request: SaveCustomTemplateRequest
  ): Promise<InvoiceTemplate> {
    try {
      // Get the base template
      const baseTemplate = await InvoiceTemplate.findByPk(request.baseTemplateId);
      if (!baseTemplate) {
        throw new Error('Base template not found');
      }

      // Apply customization to base template
      const customizationResult = await this.applyCustomization(
        baseTemplate.htmlTemplate,
        baseTemplate.cssStyles,
        request.customization
      );

      // Create new custom template
      const customTemplate = await InvoiceTemplate.create({
        userId,
        name: request.name,
        description: request.description,
        category: 'custom',
        htmlTemplate: customizationResult.html,
        cssStyles: customizationResult.css,
        previewImage: request.customization.showLogo ? 'custom-preview.png' : undefined,
        isCustomizable: true,
        isDefault: false,
        usageCount: 0
      });

      return customTemplate;
    } catch (error) {
      console.error('Error saving custom template:', error);
      throw new Error('Failed to save custom template');
    }
  }

  /**
   * Generate custom CSS based on customization options
   */
  private static generateCustomCSS(baseCSS: string, customization: TemplateCustomization): string {
    let customCSS = baseCSS;

    // Add color customizations
    customCSS += `
      :root {
        --primary-color: ${customization.primaryColor};
        --secondary-color: ${customization.secondaryColor};
      }
    `;

    // Add font family customizations
    customCSS += `
      body {
        font-family: '${customization.fontFamily}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
    `;

    // Add font size customizations
    const fontSizeMap = {
      small: '12px',
      medium: '14px',
      large: '16px'
    };
    customCSS += `
      body {
        font-size: ${fontSizeMap[customization.fontSize]};
      }
    `;

    // Add logo positioning customizations
    if (customization.showLogo) {
      customCSS += `
        .logo {
          display: block;
          text-align: ${customization.logoPosition};
        }
      `;

      // Add logo size customizations
      const logoSizeMap = {
        small: '60px',
        medium: '80px',
        large: '100px'
      };
      customCSS += `
        .logo img, .logo .logo-placeholder {
          width: ${logoSizeMap[customization.logoSize]};
          height: ${logoSizeMap[customization.logoSize]};
        }
      `;
    } else {
      customCSS += `
        .logo {
          display: none;
        }
      `;
    }

    // Add watermark customizations
    if (customization.watermarkText) {
      customCSS += `
        .watermark {
          content: "${customization.watermarkText}";
          opacity: ${customization.watermarkOpacity / 100};
        }
      `;
    }

    return customCSS;
  }

  /**
   * Get customization options for a template
   */
  static getCustomizationOptions(templateId: string): TemplateCustomization {
    // Return default customization options
    return {
      primaryColor: '#3B82F6',
      secondaryColor: '#6B7280',
      fontFamily: 'Inter',
      fontSize: 'medium',
      logoPosition: 'left',
      logoSize: 'medium',
      showLogo: true,
      showTaxNumber: true,
      showPaymentTerms: true,
      showItemCodes: false,
      showCompanyAddress: true,
      customFooterText: '',
      showWebsite: true,
      showContactInfo: true,
      watermarkText: 'DRAFT',
      watermarkOpacity: 10
    };
  }

  /**
   * Cleanup browser resources
   */
  static async cleanup(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
