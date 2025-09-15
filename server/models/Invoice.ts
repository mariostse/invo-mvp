import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

// Invoice status types
export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'refunded';

// Interface for Invoice attributes
export interface InvoiceAttributes {
  id: number;
  userId: number;
  
  // Customer Information (embedded)
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerZipCode?: string;
  customerCountry?: string;
  
  // Invoice Identity
  invoiceNumber: string;
  referenceNumber?: string;
  
  // Dates
  issueDate: Date;
  dueDate: Date;
  sentDate?: Date;
  viewedDate?: Date;
  paidDate?: Date;
  
  // Status
  status: InvoiceStatus;
  paymentStatus: PaymentStatus;
  
  // Financial
  currency: string;
  exchangeRate: number;
  subtotal: number;
  discountAmount: number;
  discountPercentage: number;
  taxAmount: number;
  taxPercentage: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  
  // Content
  notes?: string;
  termsConditions?: string;
  footerText?: string;
  
  // Template
  templateId?: number;
  logoUrl?: string;
  
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Interface for Invoice creation (omitting auto-generated fields)
export interface InvoiceCreationAttributes extends Optional<InvoiceAttributes, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'paymentStatus' | 'exchangeRate' | 'discountAmount' | 'discountPercentage' | 'taxAmount' | 'taxPercentage' | 'totalAmount' | 'amountPaid' | 'amountDue'> {}

// Interface for invoice calculations
export interface InvoiceCalculations {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  amountDue: number;
}

// Interface for invoice duplication
export interface InvoiceDuplicationOptions {
  includeItems?: boolean;
  includePayments?: boolean;
  newIssueDate?: Date;
  newDueDate?: Date;
  newCustomerId?: number;
}

class Invoice extends Model<InvoiceAttributes, InvoiceCreationAttributes> implements InvoiceAttributes {
  public id!: number;
  public userId!: number;
  
  // Customer Information (embedded)
  public customerName!: string;
  public customerEmail!: string;
  public customerPhone?: string;
  public customerAddress?: string;
  public customerCity?: string;
  public customerState?: string;
  public customerZipCode?: string;
  public customerCountry?: string;
  
  // Invoice Identity
  public invoiceNumber!: string;
  public referenceNumber?: string;
  
  // Dates
  public issueDate!: Date;
  public dueDate!: Date;
  public sentDate?: Date;
  public viewedDate?: Date;
  public paidDate?: Date;
  
  // Status
  public status!: InvoiceStatus;
  public paymentStatus!: PaymentStatus;
  
  // Financial
  public currency!: string;
  public exchangeRate!: number;
  public subtotal!: number;
  public discountAmount!: number;
  public discountPercentage!: number;
  public taxAmount!: number;
  public taxPercentage!: number;
  public totalAmount!: number;
  public amountPaid!: number;
  public amountDue!: number;
  
  // Content
  public notes?: string;
  public termsConditions?: string;
  public footerText?: string;
  
  // Template
  public templateId?: number;
  public logoUrl?: string;
  
  // Audit
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public deletedAt?: Date;

  // Instance methods

  /**
   * Calculate all invoice totals based on line items
   * This method recalculates subtotal, discounts, taxes, and total amounts
   */
  public async calculateTotals(): Promise<void> {
    try {
      // Get all invoice items
      const { InvoiceItem } = await import('./InvoiceItem');
      const items = await InvoiceItem.findAll({
        where: { invoiceId: this.id },
        order: [['sortOrder', 'ASC']]
      });

      // Calculate subtotal from line items
      let newSubtotal = 0;
      let newDiscountAmount = 0;
      let newTaxAmount = 0;

      for (const item of items) {
        const lineSubtotal = Number(item.quantity) * Number(item.unitPrice);
        const lineDiscount = Number(item.discountAmount);
        const lineTax = Number(item.taxAmount);
        
        newSubtotal += lineSubtotal;
        newDiscountAmount += lineDiscount;
        newTaxAmount += lineTax;
      }

      // Calculate discount percentage if discount amount is set
      let newDiscountPercentage = 0;
      if (newDiscountAmount > 0 && newSubtotal > 0) {
        newDiscountPercentage = (newDiscountAmount / newSubtotal) * 100;
      }

      // Calculate tax percentage if tax amount is set
      let newTaxPercentage = 0;
      if (newTaxAmount > 0 && newSubtotal > 0) {
        newTaxPercentage = (newTaxAmount / newSubtotal) * 100;
      }

      // Calculate total amount
      const newTotalAmount = newSubtotal - newDiscountAmount + newTaxAmount;

      // Calculate amount due
      const newAmountDue = newTotalAmount - Number(this.amountPaid);

      // Update the model instance
      this.subtotal = Number(newSubtotal.toFixed(2));
      this.discountAmount = Number(newDiscountAmount.toFixed(2));
      this.discountPercentage = Number(newDiscountPercentage.toFixed(2));
      this.taxAmount = Number(newTaxAmount.toFixed(2));
      this.taxPercentage = Number(newTaxPercentage.toFixed(2));
      this.totalAmount = Number(newTotalAmount.toFixed(2));
      this.amountDue = Number(newAmountDue.toFixed(2));

      // Save the updated values
      await this.save();

      // Update payment status based on new amounts
      await this.updatePaymentStatus();
    } catch (error) {
      throw new Error(`Failed to calculate invoice totals: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update invoice status with validation and business logic
   */
  public async updateStatus(newStatus: InvoiceStatus): Promise<void> {
    try {
      // Validate status transition
      if (!this.canTransitionToStatus(newStatus)) {
        throw new Error(`Invalid status transition from ${this.status} to ${newStatus}`);
      }

      // Update status
      this.status = newStatus;

      // Set relevant dates based on status
      const now = new Date();
      switch (newStatus) {
        case 'sent':
          this.sentDate = now;
          break;
        case 'viewed':
          this.viewedDate = now;
          break;
        case 'paid':
          this.paidDate = now;
          break;
        case 'overdue':
          // Overdue status is automatically managed
          break;
        case 'cancelled':
          // Cannot cancel if already paid
          if (this.paymentStatus === 'paid') {
            throw new Error('Cannot cancel a paid invoice');
          }
          break;
      }

      // Save the changes
      await this.save();

      // Update payment status if needed
      if (newStatus === 'paid' && this.paymentStatus !== 'paid') {
        await this.updatePaymentStatus();
      }
    } catch (error) {
      throw new Error(`Failed to update invoice status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add a payment to the invoice
   */
  public async addPayment(amount: number, paymentDate: Date): Promise<void> {
    try {
      if (amount <= 0) {
        throw new Error('Payment amount must be greater than zero');
      }

      if (paymentDate > new Date()) {
        throw new Error('Payment date cannot be in the future');
      }

      // Update amount paid
      this.amountPaid = Number((Number(this.amountPaid) + amount).toFixed(2));

      // Recalculate amount due
      this.amountDue = Number((Number(this.totalAmount) - Number(this.amountPaid)).toFixed(2));

      // Update payment status
      await this.updatePaymentStatus();

      // Update invoice status if fully paid
      if (this.amountDue <= 0 && this.status !== 'paid') {
        await this.updateStatus('paid');
      }

      // Save the changes
      await this.save();

      // Create payment record
      const { Payment } = await import('./Payment');
      await Payment.create({
        userId: this.userId,
        invoiceId: this.id,
        customerId: this.customerId,
        amount: amount,
        currency: this.currency,
        paymentDate: paymentDate,
        paymentMethod: 'manual', // Default method
        status: 'completed',
        reference: `Payment for invoice ${this.invoiceNumber}`
      });

    } catch (error) {
      throw new Error(`Failed to add payment: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate a unique invoice number based on user's numbering pattern
   */
  public generateInvoiceNumber(): string {
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      
      // Generate a unique suffix (timestamp + random)
      const timestamp = now.getTime().toString().slice(-6);
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      
      return `INV-${year}${month}-${timestamp}${random}`;
    } catch (error) {
      throw new Error(`Failed to generate invoice number: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if invoice is overdue
   */
  public isOverdue(): boolean {
    if (this.status === 'paid' || this.status === 'cancelled') {
      return false;
    }

    const today = new Date();
    const dueDate = new Date(this.dueDate);
    
    // Reset time to compare dates only
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    
    return today > dueDate;
  }

  /**
   * Check if invoice can be deleted
   */
  public canBeDeleted(): boolean {
    // Cannot delete if:
    // 1. Invoice has been sent or viewed
    // 2. Invoice has payments
    // 3. Invoice is not in draft status
    return this.status === 'draft' && 
           !this.sentDate && 
           !this.viewedDate && 
           Number(this.amountPaid) === 0;
  }

  /**
   * Duplicate the invoice with optional modifications
   */
  public async duplicate(options: InvoiceDuplicationOptions = {}): Promise<Invoice> {
    try {
      const {
        includeItems = true,
        includePayments = false,
        newIssueDate,
        newDueDate,
        newCustomerId
      } = options;

      // Create new invoice data
      const newInvoiceData: any = {
        userId: this.userId,
        customerId: newCustomerId || this.customerId,
        invoiceNumber: this.generateInvoiceNumber(),
        referenceNumber: this.referenceNumber ? `${this.referenceNumber}-COPY` : undefined,
        issueDate: newIssueDate || new Date(),
        dueDate: newDueDate || this.calculateNewDueDate(),
        currency: this.currency,
        exchangeRate: this.exchangeRate,
        subtotal: 0, // Will be recalculated
        discountAmount: 0,
        discountPercentage: 0,
        taxAmount: 0,
        taxPercentage: 0,
        totalAmount: 0,
        amountPaid: 0,
        amountDue: 0,
        notes: this.notes ? `${this.notes}\n\n--- Duplicated from invoice ${this.invoiceNumber} ---` : undefined,
        termsConditions: this.termsConditions,
        footerText: this.footerText,
        templateId: this.templateId,
        logoUrl: this.logoUrl,
        status: 'draft' as InvoiceStatus,
        paymentStatus: 'unpaid' as PaymentStatus
      };

      // Create the new invoice
      const newInvoice = await Invoice.create(newInvoiceData);

      // Duplicate invoice items if requested
      if (includeItems) {
        const { InvoiceItem } = await import('./InvoiceItem');
        const items = await InvoiceItem.findAll({
          where: { invoiceId: this.id },
          order: [['sortOrder', 'ASC']]
        });

        for (const item of items) {
          await InvoiceItem.create({
            invoiceId: newInvoice.id,
            description: item.description,
            itemCode: item.itemCode,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discountPercentage: item.discountPercentage,
            discountAmount: item.discountAmount,
            taxPercentage: item.taxPercentage,
            taxAmount: item.taxAmount,
            lineTotal: item.lineTotal,
            sortOrder: item.sortOrder
          });
        }

        // Recalculate totals for the new invoice
        await newInvoice.calculateTotals();
      }

      // Duplicate payments if requested (usually not needed for new invoices)
      if (includePayments && this.amountPaid > 0) {
        // This would create payment records for the new invoice
        // Usually not desired when duplicating invoices
      }

      return newInvoice;
    } catch (error) {
      throw new Error(`Failed to duplicate invoice: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update payment status based on current amounts
   */
  private async updatePaymentStatus(): Promise<void> {
    const total = Number(this.totalAmount);
    const paid = Number(this.amountPaid);
    const due = Number(this.amountDue);

    if (due <= 0) {
      this.paymentStatus = 'paid';
    } else if (paid > 0 && paid < total) {
      this.paymentStatus = 'partially_paid';
    } else if (paid === 0) {
      this.paymentStatus = 'unpaid';
    }
  }

  /**
   * Check if status transition is valid
   */
  private canTransitionToStatus(newStatus: InvoiceStatus): boolean {
    const validTransitions: Record<InvoiceStatus, InvoiceStatus[]> = {
      draft: ['sent', 'cancelled'],
      sent: ['viewed', 'paid', 'overdue', 'cancelled'],
      viewed: ['paid', 'overdue', 'cancelled'],
      paid: ['refunded'], // Note: refunded is a payment status, not invoice status
      overdue: ['paid', 'cancelled'],
      cancelled: [] // Cannot transition from cancelled
    };

    return validTransitions[this.status]?.includes(newStatus) || false;
  }

  /**
   * Calculate new due date based on current due date
   */
  private calculateNewDueDate(): Date {
    const currentDueDate = new Date(this.dueDate);
    const newDueDate = new Date(currentDueDate);
    
    // Add 30 days to the current due date
    newDueDate.setDate(newDueDate.getDate() + 30);
    
    return newDueDate;
  }

  /**
   * Get invoice summary for reporting
   */
  public getSummary(): {
    daysOverdue: number;
    isOverdue: boolean;
    paymentProgress: number;
    status: string;
  } {
    const today = new Date();
    const dueDate = new Date(this.dueDate);
    
    let daysOverdue = 0;
    if (this.isOverdue()) {
      const diffTime = today.getTime() - dueDate.getTime();
      daysOverdue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    const paymentProgress = this.totalAmount > 0 ? (Number(this.amountPaid) / Number(this.totalAmount)) * 100 : 0;

    return {
      daysOverdue,
      isOverdue: this.isOverdue(),
      paymentProgress: Number(paymentProgress.toFixed(2)),
      status: this.status
    };
  }

  /**
   * Check if invoice can be edited
   */
  public canBeEdited(): boolean {
    return this.status === 'draft' || this.status === 'sent';
  }

  /**
   * Check if invoice can be sent
   */
  public canBeSent(): boolean {
    return this.status === 'draft' && this.totalAmount > 0;
  }

  /**
   * Check if invoice can be marked as paid
   */
  public canBeMarkedAsPaid(): boolean {
    return this.status !== 'cancelled' && this.paymentStatus !== 'paid';
  }
}

export const initInvoiceModel = (sequelize: Sequelize): typeof Invoice => {
  Invoice.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    
    // Customer Information (embedded)
    customerName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    customerEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: true,
        len: [1, 255]
      }
    },
    customerPhone: {
      type: DataTypes.STRING(50),
      allowNull: true,
      validate: {
        len: [0, 50]
      }
    },
    customerAddress: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    customerCity: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    customerState: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    customerZipCode: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        len: [0, 20]
      }
    },
    customerCountry: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    
    // Invoice Identity
    invoiceNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [1, 50]
      }
    },
    referenceNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    
    // Dates
    issueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      validate: {
        isDate: true,
        notNull: true
      }
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: true,
        notNull: true,
        isFutureDate(value: any) {
          if (new Date(value) <= new Date()) {
            throw new Error('Due date must be in the future');
          }
        }
      }
    },
    sentDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: true
      }
    },
    viewedDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: true
      }
    },
    paidDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: true
      }
    },
    
    // Status
    status: {
      type: DataTypes.ENUM('draft', 'sent', 'viewed', 'paid', 'overdue', 'cancelled'),
      allowNull: false,
      defaultValue: 'draft',
      validate: {
        isIn: [['draft', 'sent', 'viewed', 'paid', 'overdue', 'cancelled']]
      }
    },
    paymentStatus: {
      type: DataTypes.ENUM('unpaid', 'partially_paid', 'paid', 'refunded'),
      allowNull: false,
      defaultValue: 'unpaid',
      validate: {
        isIn: [['unpaid', 'partially_paid', 'paid', 'refunded']]
      }
    },
    
    // Financial
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        isIn: [['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY']]
      }
    },
    exchangeRate: {
      type: DataTypes.DECIMAL(10, 6),
      allowNull: false,
      defaultValue: 1.000000,
      validate: {
        min: 0.000001
      }
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    discountAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    discountPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0,
        max: 100
      }
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    taxPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0,
        max: 100
      }
    },
    totalAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    amountPaid: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    amountDue: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    
    // Content
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    termsConditions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    footerText: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    
    // Template
    templateId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1
      }
    },
    logoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      validate: {
        isUrl: true,
        len: [0, 500]
      }
    }
  }, {
    sequelize,
    tableName: 'invoices',
    timestamps: true,
    paranoid: true, // Enables soft deletes
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['invoice_number']
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['customer_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payment_status']
      },
      {
        fields: ['due_date']
      },
      {
        fields: ['issue_date']
      },
      {
        fields: ['reference_number']
      }
    ]
  });

  return Invoice;
};

export default Invoice;
