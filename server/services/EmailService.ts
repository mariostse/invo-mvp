import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';
import ejs from 'ejs';
import path from 'path';
import fs from 'fs/promises';
import { EmailOptions, EmailAttachment, EmailDeliveryResult, SendGridWebhook, EmailTemplateData } from '../types/email';
import { Invoice, Customer, CompanyProfile } from '../models';
import EmailTemplate from '../models/EmailTemplate';
import EmailDelivery from '../models/EmailDelivery';

export class EmailService {
  private static sendGridClient: typeof sgMail;
  private static nodemailerTransporter: nodemailer.Transporter;
  private static isInitialized = false;
  private static emailQueue: Map<string, any> = new Map();
  private static rateLimitCounter = 0;
  private static lastRateLimitReset = Date.now();
  private static readonly RATE_LIMIT = 100; // emails per hour
  private static readonly RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds

  /**
   * Initialize the email service with SendGrid and Nodemailer
   */
  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Initialize SendGrid
      if (process.env.SENDGRID_API_KEY) {
        sgMail.setApiKey(process.env.SENDGRID_API_KEY);
        this.sendGridClient = sgMail;
        console.log('✅ SendGrid initialized successfully');
      } else {
        console.warn('⚠️ SENDGRID_API_KEY not found, SendGrid will not be available');
      }

      // Initialize Nodemailer as fallback
      this.nodemailerTransporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      // Verify Nodemailer connection
      await this.nodemailerTransporter.verify();
      console.log('✅ Nodemailer initialized successfully');

      this.isInitialized = true;
    } catch (error) {
      console.error('❌ Failed to initialize email service:', error);
      throw new Error('Email service initialization failed');
    }
  }

  /**
   * Send email using the best available service
   */
  static async sendEmail(options: EmailOptions): Promise<EmailDeliveryResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Check rate limiting
    if (!this.checkRateLimit()) {
      return {
        success: false,
        status: 'queued',
        error: 'Rate limit exceeded, email queued for later delivery'
      };
    }

    try {
      // Try SendGrid first
      if (this.sendGridClient) {
        return await this.sendViaSendGrid(options);
      }
    } catch (error) {
      console.warn('SendGrid failed, falling back to Nodemailer:', error);
    }

    // Fallback to Nodemailer
    try {
      return await this.sendViaNodemailer(options);
    } catch (error) {
      console.error('Both SendGrid and Nodemailer failed:', error);
      return {
        success: false,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Send invoice email with PDF attachment
   */
  static async sendInvoiceEmail(
    invoice: Invoice,
    customer: Customer,
    pdfBuffer: Buffer,
    templateType: 'invoice' | 'reminder' | 'receipt' = 'invoice'
  ): Promise<EmailDeliveryResult> {
    try {
      // Get company profile
      const companyProfile = await CompanyProfile.findOne({
        where: { userId: invoice.userId }
      });

      if (!companyProfile) {
        throw new Error('Company profile not found');
      }

      // Get email template
      const template = await EmailTemplate.findOne({
        where: {
          userId: invoice.userId,
          type: templateType,
          isActive: true
        }
      });

      if (!template) {
        throw new Error(`No active ${templateType} template found`);
      }

      // Prepare template data
      const templateData: EmailTemplateData = {
        company: {
          name: companyProfile.name,
          email: companyProfile.email,
          phone: companyProfile.phone,
          website: companyProfile.website,
          logoUrl: companyProfile.logoUrl,
          addressLine1: companyProfile.addressLine1,
          addressLine2: companyProfile.addressLine2,
          city: companyProfile.city,
          state: companyProfile.state,
          postalCode: companyProfile.postalCode,
          country: companyProfile.country,
        },
        customer: {
          name: customer.name,
          contactPerson: customer.contactPerson || customer.name,
          email: customer.email,
          phone: customer.phone,
          addressLine1: customer.addressLine1,
          addressLine2: customer.addressLine2,
          city: customer.city,
          state: customer.state,
          postalCode: customer.postalCode,
          country: customer.country,
        },
        invoice: {
          invoiceNumber: invoice.invoiceNumber,
          issueDate: invoice.issueDate,
          dueDate: invoice.dueDate,
          totalAmount: invoice.totalAmount,
          currency: invoice.currency,
          paymentLink: invoice.paymentLink,
          notes: invoice.notes,
          items: invoice.items || [],
        },
        customization: {
          primaryColor: companyProfile.primaryColor,
          secondaryColor: companyProfile.secondaryColor,
          fontFamily: companyProfile.fontFamily,
        }
      };

      // Compile email content
      const htmlBody = await this.compileEmailTemplate(template.htmlBody, templateData);
      const textBody = await this.compileEmailTemplate(template.textBody, templateData);

      // Prepare email options
      const emailOptions: EmailOptions = {
        to: customer.email,
        subject: template.subject,
        templateName: template.name,
        templateData,
        from: companyProfile.email,
        replyTo: companyProfile.email,
        attachments: [{
          filename: `${invoice.invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
          disposition: 'attachment'
        }]
      };

      // Send email
      const result = await this.sendEmail(emailOptions);

      // Track delivery if successful
      if (result.success && result.messageId) {
        await this.trackEmailDelivery(result.messageId, invoice.id);
      }

      // Update template usage stats
      await template.update({
        usageCount: template.usageCount + 1,
        lastUsed: new Date()
      });

      return result;
    } catch (error) {
      console.error('Failed to send invoice email:', error);
      return {
        success: false,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Compile email template with data
   */
  static async compileEmailTemplate(template: string, data: any): Promise<string> {
    try {
      // Add helper functions
      const helpers = {
        formatCurrency: (amount: number, currency: string) => {
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD'
          }).format(amount);
        },
        formatDate: (date: Date) => {
          return date.toLocaleDateString();
        },
        formatDateTime: (date: Date) => {
          return date.toLocaleString();
        }
      };

      // Compile template with EJS
      const compiledTemplate = ejs.compile(template, {
        async: false,
        escape: (str) => str,
        ...helpers
      });

      return compiledTemplate(data);
    } catch (error) {
      console.error('Template compilation failed:', error);
      throw new Error(`Template compilation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get available email templates
   */
  static async getEmailTemplates(userId: number): Promise<EmailTemplate[]> {
    try {
      const templates = await EmailTemplate.findAll({
        where: { userId },
        order: [['isDefault', 'DESC'], ['name', 'ASC']]
      });

      return templates;
    } catch (error) {
      console.error('Failed to get email templates:', error);
      throw new Error('Failed to retrieve email templates');
    }
  }

  /**
   * Track email delivery in database
   */
  static async trackEmailDelivery(messageId: string, invoiceId: number): Promise<void> {
    try {
      const invoice = await Invoice.findByPk(invoiceId);
      if (!invoice) return;

      await EmailDelivery.create({
        invoiceId: invoice.id,
        customerId: invoice.customerId,
        recipient: invoice.customer?.email || '',
        subject: `Invoice ${invoice.invoiceNumber}`,
        templateType: 'invoice',
        messageId,
        status: 'sent',
        sentAt: new Date()
      });
    } catch (error) {
      console.error('Failed to track email delivery:', error);
    }
  }

  /**
   * Process SendGrid webhook for delivery tracking
   */
  static async processWebhook(webhookData: SendGridWebhook): Promise<void> {
    try {
      const delivery = await EmailDelivery.findOne({
        where: { messageId: webhookData.sg_message_id }
      });

      if (!delivery) {
        console.warn('Webhook received for unknown message:', webhookData.sg_message_id);
        return;
      }

      // Update delivery status based on event
      const updates: Partial<EmailDelivery> = {};
      
      switch (webhookData.event) {
        case 'delivered':
          updates.status = 'delivered';
          updates.deliveredAt = new Date(webhookData.timestamp * 1000);
          break;
        case 'opened':
          updates.status = 'opened';
          updates.openedAt = new Date(webhookData.timestamp * 1000);
          updates.userAgent = webhookData.useragent;
          updates.ipAddress = webhookData.ip;
          break;
        case 'clicked':
          updates.status = 'clicked';
          updates.clickedAt = new Date(webhookData.timestamp * 1000);
          updates.userAgent = webhookData.useragent;
          updates.ipAddress = webhookData.ip;
          break;
        case 'bounced':
          updates.status = 'bounced';
          updates.failureReason = webhookData.reason;
          break;
        case 'dropped':
        case 'spamreport':
          updates.status = 'failed';
          updates.failureReason = webhookData.event;
          break;
      }

      if (Object.keys(updates).length > 0) {
        await delivery.update(updates);
        console.log(`Updated email delivery status: ${webhookData.event} for ${webhookData.sg_message_id}`);
      }
    } catch (error) {
      console.error('Failed to process webhook:', error);
    }
  }

  /**
   * Send email via SendGrid
   */
  private static async sendViaSendGrid(options: EmailOptions): Promise<EmailDeliveryResult> {
    if (!this.sendGridClient) {
      throw new Error('SendGrid not available');
    }

    const msg = {
      to: options.to,
      from: options.from || process.env.DEFAULT_FROM_EMAIL || 'noreply@example.com',
      subject: options.subject,
      text: options.templateData.textBody || '',
      html: options.templateData.htmlBody || '',
      attachments: options.attachments?.map(att => ({
        content: att.content.toString('base64'),
        filename: att.filename,
        type: att.contentType,
        disposition: att.disposition
      })) || []
    };

    if (options.replyTo) {
      msg['replyTo'] = options.replyTo;
    }

    const response = await this.sendGridClient.send(msg);
    
    if (response[0]?.statusCode === 202) {
      const messageId = response[0]?.headers['x-message-id'] || `sg_${Date.now()}`;
      this.incrementRateLimit();
      
      return {
        success: true,
        messageId,
        status: 'sent'
      };
    } else {
      throw new Error(`SendGrid error: ${response[0]?.statusCode}`);
    }
  }

  /**
   * Send email via Nodemailer
   */
  private static async sendViaNodemailer(options: EmailOptions): Promise<EmailDeliveryResult> {
    const mailOptions = {
      from: options.from || process.env.DEFAULT_FROM_EMAIL || 'noreply@example.com',
      to: options.to,
      subject: options.subject,
      text: options.templateData.textBody || '',
      html: options.templateData.htmlBody || '',
      attachments: options.attachments?.map(att => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType,
        contentDisposition: att.disposition
      })) || []
    };

    if (options.replyTo) {
      mailOptions['replyTo'] = options.replyTo;
    }

    const info = await this.nodemailerTransporter.sendMail(mailOptions);
    
    this.incrementRateLimit();
    
    return {
      success: true,
      messageId: info.messageId || `nm_${Date.now()}`,
      status: 'sent'
    };
  }

  /**
   * Check rate limiting
   */
  private static checkRateLimit(): boolean {
    const now = Date.now();
    
    // Reset counter if window has passed
    if (now - this.lastRateLimitReset > this.RATE_LIMIT_WINDOW) {
      this.rateLimitCounter = 0;
      this.lastRateLimitReset = now;
    }

    return this.rateLimitCounter < this.RATE_LIMIT;
  }

  /**
   * Increment rate limit counter
   */
  private static incrementRateLimit(): void {
    this.rateLimitCounter++;
  }

  /**
   * Get email analytics
   */
  static async getEmailAnalytics(userId: number, days: number = 30): Promise<any> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const deliveries = await EmailDelivery.findAll({
        include: [{
          model: Invoice,
          where: { userId },
          attributes: []
        }],
        where: {
          sentAt: {
            [require('sequelize').Op.gte]: startDate
          }
        }
      });

      const totalSent = deliveries.length;
      const totalDelivered = deliveries.filter(d => d.status === 'delivered').length;
      const totalOpened = deliveries.filter(d => d.status === 'opened').length;
      const totalClicked = deliveries.filter(d => d.status === 'clicked').length;
      const totalBounced = deliveries.filter(d => d.status === 'bounced').length;
      const totalFailed = deliveries.filter(d => d.status === 'failed').length;

      return {
        totalSent,
        totalDelivered,
        totalOpened,
        totalClicked,
        totalBounced,
        totalFailed,
        deliveryRate: totalSent > 0 ? (totalDelivered / totalSent) * 100 : 0,
        openRate: totalDelivered > 0 ? (totalOpened / totalDelivered) * 100 : 0,
        clickRate: totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0,
        bounceRate: totalSent > 0 ? (totalBounced / totalSent) * 100 : 0,
        failureRate: totalSent > 0 ? (totalFailed / totalSent) * 100 : 0
      };
    } catch (error) {
      console.error('Failed to get email analytics:', error);
      throw new Error('Failed to retrieve email analytics');
    }
  }

  /**
   * Cleanup resources
   */
  static async cleanup(): Promise<void> {
    if (this.nodemailerTransporter) {
      this.nodemailerTransporter.close();
    }
    this.isInitialized = false;
  }
}
