import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

// Interface for ConnectedPayment attributes
export interface ConnectedPaymentAttributes {
  id: number;
  invoiceId: number;
  userId: number;
  customerId: number;
  stripeConnectAccountId: number;

  // Payment Details
  amount: number; // Amount in cents
  currency: string;

  // Stripe Connect Transaction
  stripePaymentIntentId: string;
  stripeChargeId?: string;
  stripeTransferId?: string;

  // Platform Revenue
  platformFeeAmount: number; // Platform fee in cents
  userReceiveAmount: number; // Amount user receives after fees in cents

  // Status
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
  paymentMethod: 'card' | 'ach' | 'bank_transfer';

  // Timing
  paymentDate: Date;
  transferDate?: Date;

  // Failure Handling
  failureCode?: string;
  failureMessage?: string;

  // Refunds
  refundedAmount: number; // Amount refunded in cents
  refundReason?: string;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

// Interface for ConnectedPayment creation (omitting auto-generated fields)
export interface ConnectedPaymentCreationAttributes extends Optional<
  ConnectedPaymentAttributes,
  'id' | 'createdAt' | 'updatedAt' | 'status' | 'refundedAmount'
> {}

class ConnectedPayment extends Model<ConnectedPaymentAttributes, ConnectedPaymentCreationAttributes> implements ConnectedPaymentAttributes {
  public id!: number;
  public invoiceId!: number;
  public userId!: number;
  public customerId!: number;
  public stripeConnectAccountId!: number;

  // Payment Details
  public amount!: number;
  public currency!: string;

  // Stripe Connect Transaction
  public stripePaymentIntentId!: string;
  public stripeChargeId?: string;
  public stripeTransferId?: string;

  // Platform Revenue
  public platformFeeAmount!: number;
  public userReceiveAmount!: number;

  // Status
  public status!: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
  public paymentMethod!: 'card' | 'ach' | 'bank_transfer';

  // Timing
  public paymentDate!: Date;
  public transferDate?: Date;

  // Failure Handling
  public failureCode?: string;
  public failureMessage?: string;

  // Refunds
  public refundedAmount!: number;
  public refundReason?: string;

  // Audit
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Instance methods

  /**
   * Check if payment is successful
   */
  public isSuccessful(): boolean {
    return this.status === 'succeeded';
  }

  /**
   * Check if payment failed
   */
  public isFailed(): boolean {
    return this.status === 'failed';
  }

  /**
   * Check if payment is refundable
   */
  public isRefundable(): boolean {
    return this.status === 'succeeded' && this.refundedAmount < this.amount;
  }

  /**
   * Get the amount that can still be refunded
   */
  public getRefundableAmount(): number {
    return this.amount - this.refundedAmount;
  }

  /**
   * Get payment amount in dollars (from cents)
   */
  public getAmountInDollars(): number {
    return this.amount / 100;
  }

  /**
   * Get platform fee amount in dollars (from cents)
   */
  public getPlatformFeeInDollars(): number {
    return this.platformFeeAmount / 100;
  }

  /**
   * Get user receive amount in dollars (from cents)
   */
  public getUserReceiveAmountInDollars(): number {
    return this.userReceiveAmount / 100;
  }

  /**
   * Get refunded amount in dollars (from cents)
   */
  public getRefundedAmountInDollars(): number {
    return this.refundedAmount / 100;
  }

  /**
   * Get payment summary
   */
  public getSummary(): {
    id: number;
    amount: number;
    currency: string;
    status: string;
    paymentMethod: string;
    paymentDate: Date;
    platformFee: number;
    userReceiveAmount: number;
    refundedAmount: number;
    isSuccessful: boolean;
    isRefundable: boolean;
    canRefund: boolean;
    refundableAmount: number;
  } {
    return {
      id: this.id,
      amount: this.getAmountInDollars(),
      currency: this.currency,
      status: this.status,
      paymentMethod: this.paymentMethod,
      paymentDate: this.paymentDate,
      platformFee: this.getPlatformFeeInDollars(),
      userReceiveAmount: this.getUserReceiveAmountInDollars(),
      refundedAmount: this.getRefundedAmountInDollars(),
      isSuccessful: this.isSuccessful(),
      isRefundable: this.isRefundable(),
      canRefund: this.isRefundable() && this.getRefundableAmount() > 0,
      refundableAmount: this.getRefundableAmount() / 100
    };
  }

  /**
   * Process a refund
   */
  public async processRefund(
    refundAmount: number,
    reason?: string
  ): Promise<{ success: boolean; message: string; refundAmount: number }> {
    if (!this.isRefundable()) {
      return {
        success: false,
        message: 'Payment is not refundable',
        refundAmount: 0
      };
    }

    const refundableAmount = this.getRefundableAmount();
    const actualRefundAmount = Math.min(refundAmount, refundableAmount);

    if (actualRefundAmount <= 0) {
      return {
        success: false,
        message: 'No amount available for refund',
        refundAmount: 0
      };
    }

    // Update refunded amount
    this.refundedAmount += actualRefundAmount;
    if (this.refundedAmount >= this.amount) {
      this.status = 'refunded';
    }

    if (reason) {
      this.refundReason = reason;
    }

    await this.save();

    return {
      success: true,
      message: `Refund of $${(actualRefundAmount / 100).toFixed(2)} processed successfully`,
      refundAmount: actualRefundAmount
    };
  }
}

export const initConnectedPaymentModel = (sequelize: Sequelize): typeof ConnectedPayment => {
  ConnectedPayment.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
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
    stripeConnectAccountId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stripe_connect_accounts',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },

    // Payment Details
    amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        len: [3, 3]
      }
    },

    // Stripe Connect Transaction
    stripePaymentIntentId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true
      }
    },
    stripeChargeId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      unique: true
    },
    stripeTransferId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      unique: true
    },

    // Platform Revenue
    platformFeeAmount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    userReceiveAmount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0
      }
    },

    // Status
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'succeeded', 'failed', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'processing', 'succeeded', 'failed', 'refunded']]
      }
    },
    paymentMethod: {
      type: DataTypes.ENUM('card', 'ach', 'bank_transfer'),
      allowNull: false,
      defaultValue: 'card',
      validate: {
        isIn: [['card', 'ach', 'bank_transfer']]
      }
    },

    // Timing
    paymentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    transferDate: {
      type: DataTypes.DATE,
      allowNull: true
    },

    // Failure Handling
    failureCode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    failureMessage: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    // Refunds
    refundedAmount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    refundReason: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'connected_payments',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['invoice_id']
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['customer_id']
      },
      {
        fields: ['stripe_connect_account_id']
      },
      {
        unique: true,
        fields: ['stripe_payment_intent_id']
      },
      {
        unique: true,
        fields: ['stripe_charge_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payment_date']
      },
      {
        fields: ['payment_method']
      }
    ]
  });

  return ConnectedPayment;
};

export default ConnectedPayment;
