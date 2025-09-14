import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

// Interface for Payment attributes
export interface PaymentAttributes {
  id: number;
  userId: number;
  invoiceId: number;
  customerId: number;
  amount: number;
  currency: string;
  
  // Payment Details
  paymentDate: Date;
  paymentMethod: 'stripe' | 'manual' | 'bank_transfer' | 'check' | 'cash' | 'paypal' | 'credit_card';
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  
  // Stripe Integration
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  stripeChargeId?: string;
  
  // Additional Information
  reference?: string;
  notes?: string;
  receiptNumber?: string;
  
  // Refund Information
  refundAmount?: number;
  refundReason?: string;
  refundDate?: Date;
  
  // Audit
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Interface for Payment creation (omitting auto-generated fields)
export interface PaymentCreationAttributes extends Optional<PaymentAttributes, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'currency'> {}

class Payment extends Model<PaymentAttributes, PaymentCreationAttributes> implements PaymentAttributes {
  public id!: number;
  public userId!: number;
  public invoiceId!: number;
  public customerId!: number;
  public amount!: number;
  public currency!: string;
  
  // Payment Details
  public paymentDate!: Date;
  public paymentMethod!: 'stripe' | 'manual' | 'bank_transfer' | 'check' | 'cash' | 'paypal' | 'credit_card';
  public status!: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  
  // Stripe Integration
  public stripePaymentIntentId?: string;
  public stripeSessionId?: string;
  public stripeChargeId?: string;
  
  // Additional Information
  public reference?: string;
  public notes?: string;
  public receiptNumber?: string;
  
  // Refund Information
  public refundAmount?: number;
  public refundReason?: string;
  public refundDate?: Date;
  
  // Audit
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public deletedAt?: Date;
}

export const initPaymentModel = (sequelize: Sequelize): typeof Payment => {
  Payment.init({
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
    invoiceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'invoices',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: {
        min: 0.01,
        max: 999999.99
      }
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        isIn: [['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY']]
      }
    },
    
    // Payment Details
    paymentDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      validate: {
        isDate: true,
        notEmpty: true
      }
    },
    paymentMethod: {
      type: DataTypes.ENUM('stripe', 'manual', 'bank_transfer', 'check', 'cash', 'paypal', 'credit_card'),
      allowNull: false,
      defaultValue: 'stripe',
      validate: {
        isIn: [['stripe', 'manual', 'bank_transfer', 'check', 'cash', 'paypal', 'credit_card']]
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'completed', 'failed', 'refunded', 'cancelled']]
      }
    },
    
    // Stripe Integration
    stripePaymentIntentId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
      validate: {
        len: [0, 255]
      }
    },
    stripeSessionId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    stripeChargeId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    
    // Additional Information
    reference: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    receiptNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
      validate: {
        len: [0, 100]
      }
    },
    
    // Refund Information
    refundAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 999999.99
      }
    },
    refundReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    refundDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: true
      }
    }
  }, {
    sequelize,
    tableName: 'payments',
    timestamps: true,
    paranoid: true, // Enables soft deletes
    underscored: true,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['invoice_id']
      },
      {
        fields: ['customer_id']
      },
      {
        fields: ['payment_date']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payment_method']
      },
      {
        unique: true,
        fields: ['stripe_payment_intent_id']
      },
      {
        unique: true,
        fields: ['receipt_number']
      }
    ]
  });

  return Payment;
};

export default Payment;
