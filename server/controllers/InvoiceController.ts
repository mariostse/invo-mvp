import { Request, Response } from 'express';
import { Invoice, Customer, User, InvoiceItem } from '../models';
import { InvoiceStatus, PaymentStatus } from '../types';
import { PDFGenerationService } from '../services/PDFGenerationService';
import { EmailService } from '../services/EmailService';

export class InvoiceController {
  // Get all invoices with pagination and filtering
  static async getInvoices(req: Request, res: Response): Promise<void> {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        paymentStatus,
        customerId,
        dateFrom,
        dateTo,
        search,
        sortBy = 'issueDate',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      
      // Build where clause
      const whereClause: any = {};
      if (status) whereClause.status = status;
      if (paymentStatus) whereClause.paymentStatus = paymentStatus;
      if (customerId) whereClause.customerId = customerId;
      if (dateFrom || dateTo) {
        whereClause.issueDate = {};
        if (dateFrom) whereClause.issueDate.$gte = new Date(dateFrom as string);
        if (dateTo) whereClause.issueDate.$lte = new Date(dateTo as string);
      }

      // Build search clause
      if (search) {
        whereClause.$or = [
          { invoiceNumber: { $iLike: `%${search}%` } },
          { referenceNumber: { $iLike: `%${search}%` } },
          { notes: { $iLike: `%${search}%` } }
        ];
      }

      // Build order clause
      const orderClause = [[sortBy, sortOrder.toUpperCase()]];

      // Get invoices with associations
      const { rows: invoices, count } = await Invoice.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Customer,
            as: 'customer',
            attributes: ['id', 'companyName', 'contactName', 'email']
          },
          {
            model: User,
            as: 'user',
            attributes: ['id', 'companyName', 'email']
          }
        ],
        order: orderClause,
        limit: Number(limit),
        offset
      });

      // Calculate pagination info
      const totalPages = Math.ceil(count / Number(limit));
      const hasNextPage = Number(page) < totalPages;
      const hasPrevPage = Number(page) > 1;

      res.json({
        invoices,
        pagination: {
          currentPage: Number(page),
          totalPages,
          totalItems: count,
          itemsPerPage: Number(limit),
          hasNextPage,
          hasPrevPage
        }
      });
    } catch (error) {
      console.error('Error getting invoices:', error);
      res.status(500).json({ error: 'Failed to get invoices' });
    }
  }

  // Get single invoice by ID
  static async getInvoice(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await Invoice.findByPk(id, {
        include: [
          {
            model: Customer,
            as: 'customer',
            include: ['billingAddress', 'shippingAddress']
          },
          {
            model: User,
            as: 'user'
          },
          {
            model: InvoiceItem,
            as: 'lineItems',
            order: [['displayOrder', 'ASC']]
          }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      res.json({ invoice });
    } catch (error) {
      console.error('Error getting invoice:', error);
      res.status(500).json({ error: 'Failed to get invoice' });
    }
  }

  // Get invoice by ID (for internal use)
  static async getInvoiceById(id: string): Promise<Invoice | null> {
    try {
      return await Invoice.findByPk(id, {
        include: [
          {
            model: Customer,
            as: 'customer',
            include: ['billingAddress', 'shippingAddress']
          },
          {
            model: User,
            as: 'user'
          },
          {
            model: InvoiceItem,
            as: 'lineItems',
            order: [['displayOrder', 'ASC']]
          }
        ]
      });
    } catch (error) {
      console.error('Error getting invoice by ID:', error);
      return null;
    }
  }

  // Create new invoice
  static async createInvoice(req: Request, res: Response): Promise<void> {
    try {
      const {
        customerId,
        invoiceNumber,
        referenceNumber,
        issueDate,
        dueDate,
        currency,
        notes,
        terms,
        lineItems,
        status = 'draft',
        paymentStatus = 'pending'
      } = req.body;

      // Validate required fields
      if (!customerId || !lineItems || lineItems.length === 0) {
        return res.status(400).json({ 
          error: 'Customer ID and line items are required' 
        });
      }

      // Check if customer exists
      const customer = await Customer.findByPk(customerId);
      if (!customer) {
        return res.status(400).json({ error: 'Customer not found' });
      }

      // Generate invoice number if not provided
      const finalInvoiceNumber = invoiceNumber || await this.generateUniqueInvoiceNumber();

      // Create invoice
      const invoice = await Invoice.create({
        userId: (req as any).user.id,
        customerId,
        invoiceNumber: finalInvoiceNumber,
        referenceNumber,
        issueDate: issueDate || new Date(),
        dueDate: dueDate || this.calculateDueDate(),
        currency: currency || 'USD',
        notes,
        terms,
        status,
        paymentStatus
      });

      // Create line items
      if (lineItems && lineItems.length > 0) {
        const invoiceLineItems = lineItems.map((item: any, index: number) => ({
          invoiceId: invoice.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount || 0,
          tax: item.tax || 0,
          displayOrder: index
        }));

        await InvoiceItem.bulkCreate(invoiceLineItems);
      }

      // Get complete invoice with associations
      const completeInvoice = await this.getInvoiceById(invoice.id.toString());

      res.status(201).json({ 
        invoice: completeInvoice,
        message: 'Invoice created successfully' 
      });
    } catch (error) {
      console.error('Error creating invoice:', error);
      res.status(500).json({ error: 'Failed to create invoice' });
    }
  }

  // Update existing invoice
  static async updateInvoice(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      // Check if invoice can be edited
      if (!invoice.canBeEdited()) {
        return res.status(400).json({ 
          error: 'Invoice cannot be edited in its current status' 
        });
      }

      // Update invoice
      await invoice.update(updateData);

      // Update line items if provided
      if (updateData.lineItems) {
        // Delete existing line items
        await InvoiceItem.destroy({ where: { invoiceId: id } });

        // Create new line items
        const invoiceLineItems = updateData.lineItems.map((item: any, index: number) => ({
          invoiceId: id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount || 0,
          tax: item.tax || 0,
          displayOrder: index
        }));

        await InvoiceItem.bulkCreate(invoiceLineItems);
      }

      // Get updated invoice
      const updatedInvoice = await this.getInvoiceById(id);

      res.json({ 
        invoice: updatedInvoice,
        message: 'Invoice updated successfully' 
      });
    } catch (error) {
      console.error('Error updating invoice:', error);
      res.status(500).json({ error: 'Failed to update invoice' });
    }
  }

  // Delete invoice
  static async deleteInvoice(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      // Check if invoice can be deleted
      if (!invoice.canBeDeleted()) {
        return res.status(400).json({ 
          error: 'Invoice cannot be deleted in its current status' 
        });
      }

      // Soft delete invoice and line items
      await invoice.destroy();
      await InvoiceItem.destroy({ where: { invoiceId: id } });

      res.json({ message: 'Invoice deleted successfully' });
    } catch (error) {
      console.error('Error deleting invoice:', error);
      res.status(500).json({ error: 'Failed to delete invoice' });
    }
  }

  // Send invoice email
  static async sendInvoiceEmail(
    invoice: Invoice, 
    pdfBuffer: Buffer, 
    emailData: any
  ): Promise<void> {
    try {
      const { subject, message, cc, bcc } = emailData;
      
      // Default email subject if not provided
      const emailSubject = subject || `Invoice ${invoice.invoiceNumber} from ${invoice.user?.companyName}`;
      
      // Default email message if not provided
      const emailMessage = message || `Please find attached invoice ${invoice.invoiceNumber} for ${invoice.customer?.companyName}.`;

      // Send email with PDF attachment
      await EmailService.sendEmail({
        to: invoice.customer?.email || '',
        subject: emailSubject,
        text: emailMessage,
        html: this.generateEmailHTML(invoice, emailMessage),
        attachments: [{
          filename: `invoice-${invoice.invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }],
        cc,
        bcc
      });

      console.log(`Invoice email sent successfully for invoice ${invoice.invoiceNumber}`);
    } catch (error) {
      console.error('Error sending invoice email:', error);
      throw new Error('Failed to send invoice email');
    }
  }

  // Generate unique invoice number
  private static async generateUniqueInvoiceNumber(): Promise<string> {
    const prefix = 'INV';
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    
    // Get the last invoice number for this month
    const lastInvoice = await Invoice.findOne({
      where: {
        invoiceNumber: {
          $like: `${prefix}-${year}${month}-%`
        }
      },
      order: [['invoiceNumber', 'DESC']]
    });

    let sequence = 1;
    if (lastInvoice) {
      const lastSequence = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }

    return `${prefix}-${year}${month}-${String(sequence).padStart(4, '0')}`;
  }

  // Calculate due date based on payment terms
  private static calculateDueDate(): Date {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30); // Default 30 days
    return dueDate;
  }

  // Generate email HTML
  private static generateEmailHTML(invoice: Invoice, message: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Invoice ${invoice.invoiceNumber}</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #2c3e50;">Invoice ${invoice.invoiceNumber}</h2>
            <p>${message}</p>
            
            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Invoice Details</h3>
              <p><strong>Amount:</strong> ${invoice.currency} ${invoice.total}</p>
              <p><strong>Due Date:</strong> ${invoice.dueDate?.toLocaleDateString()}</p>
              <p><strong>Status:</strong> ${invoice.status}</p>
            </div>
            
            <p>If you have any questions, please don't hesitate to contact us.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="font-size: 12px; color: #666;">
              This is an automated message. Please do not reply to this email.
            </p>
          </div>
        </body>
      </html>
    `;
  }
}
