import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

// Interface for StripeConnectAccount attributes
export interface StripeConnectAccountAttributes {
  id: number;
  userId: number;

  // Stripe Connect Details
  stripeAccountId: string;
  accountType: 'express' | 'standard' | 'custom';

  // Account Status
  status: 'pending' | 'active' | 'restricted' | 'rejected' | 'inactive';
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;

  // Business Information (cached from Stripe)
  businessName?: string;
  businessType?: 'individual' | 'company' | 'non_profit' | 'government_entity';
  country: string;
  currency: string;

  // Verification Status
  requiresAction: boolean;
  requiresActionFields?: string[];
  verificationStatus: 'pending' | 'verified' | 'requires_action';

  // Capabilities
  capabilities: {
    card_payments?: 'active' | 'inactive' | 'pending';
    transfers?: 'active' | 'inactive' | 'pending';
    tax_reporting_us_1099_k?: 'active' | 'inactive' | 'pending';
  };

  // Settings
  defaultCurrency: string;
  statementDescriptor?: string;

  // Platform Fees (your revenue)
  platformFeePercentage: number;
  platformFeeFixed: number;

  // Onboarding
  onboardingCompleted: boolean;
  onboardingUrl?: string;

  // Metadata
  lastSyncAt?: Date;
  metadata?: Record<string, any>;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

// Interface for StripeConnectAccount creation (omitting auto-generated fields)
export interface StripeConnectAccountCreationAttributes extends Optional<
  StripeConnectAccountAttributes,
  'id' | 'createdAt' | 'updatedAt' | 'status' | 'chargesEnabled' | 'payoutsEnabled' |
  'detailsSubmitted' | 'requiresAction' | 'verificationStatus' | 'capabilities' |
  'onboardingCompleted' | 'platformFeePercentage' | 'platformFeeFixed'
> {}

class StripeConnectAccount extends Model<StripeConnectAccountAttributes, StripeConnectAccountCreationAttributes> implements StripeConnectAccountAttributes {
  public id!: number;
  public userId!: number;

  // Stripe Connect Details
  public stripeAccountId!: string;
  public accountType!: 'express' | 'standard' | 'custom';

  // Account Status
  public status!: 'pending' | 'active' | 'restricted' | 'rejected' | 'inactive';
  public chargesEnabled!: boolean;
  public payoutsEnabled!: boolean;
  public detailsSubmitted!: boolean;

  // Business Information (cached from Stripe)
  public businessName?: string;
  public businessType?: 'individual' | 'company' | 'non_profit' | 'government_entity';
  public country!: string;
  public currency!: string;

  // Verification Status
  public requiresAction!: boolean;
  public requiresActionFields?: string[];
  public verificationStatus!: 'pending' | 'verified' | 'requires_action';

  // Capabilities
  public capabilities!: {
    card_payments?: 'active' | 'inactive' | 'pending';
    transfers?: 'active' | 'inactive' | 'pending';
    tax_reporting_us_1099_k?: 'active' | 'inactive' | 'pending';
  };

  // Settings
  public defaultCurrency!: string;
  public statementDescriptor?: string;

  // Platform Fees (your revenue)
  public platformFeePercentage!: number;
  public platformFeeFixed!: number;

  // Onboarding
  public onboardingCompleted!: boolean;
  public onboardingUrl?: string;

  // Metadata
  public lastSyncAt?: Date;
  public metadata?: Record<string, any>;

  // Audit
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Instance methods

  /**
   * Check if the connected account is ready to accept payments
   */
  public isReadyForPayments(): boolean {
    return this.status === 'active' &&
           this.chargesEnabled === true &&
           this.detailsSubmitted === true &&
           this.onboardingCompleted === true;
  }

  /**
   * Check if the connected account requires action from the user
   */
  public needsAction(): boolean {
    return this.requiresAction === true ||
           this.status === 'restricted' ||
           this.verificationStatus === 'requires_action';
  }

  /**
   * Get the account's display name
   */
  public getDisplayName(): string {
    if (this.businessName) {
      return this.businessName;
    }
    return `Stripe Account (${this.stripeAccountId.slice(-8)})`;
  }

  /**
   * Check if the account can receive payouts
   */
  public canReceivePayouts(): boolean {
    return this.status === 'active' &&
           this.payoutsEnabled === true &&
           this.detailsSubmitted === true;
  }

  /**
   * Calculate platform fee for a given amount
   */
  public calculatePlatformFee(amountInCents: number): { platformFee: number; userReceiveAmount: number } {
    const platformFee = Math.round(
      (amountInCents * this.platformFeePercentage / 100) + this.platformFeeFixed
    );

    const userReceiveAmount = amountInCents - platformFee;

    return {
      platformFee,
      userReceiveAmount: Math.max(0, userReceiveAmount) // Ensure non-negative
    };
  }

  /**
   * Get account status summary
   */
  public getStatusSummary(): {
    status: string;
    isActive: boolean;
    canAcceptPayments: boolean;
    needsAttention: boolean;
    message: string;
  } {
    const summary = {
      status: this.status,
      isActive: this.status === 'active',
      canAcceptPayments: this.isReadyForPayments(),
      needsAttention: this.needsAction(),
      message: ''
    };

    if (this.needsAction()) {
      if (this.requiresActionFields && this.requiresActionFields.length > 0) {
        summary.message = `Additional information required: ${this.requiresActionFields.join(', ')}`;
      } else {
        summary.message = 'Account requires attention. Please check your Stripe dashboard.';
      }
    } else if (this.isReadyForPayments()) {
      summary.message = 'Account is active and ready to accept payments.';
    } else if (this.onboardingCompleted) {
      summary.message = 'Onboarding completed. Account is being reviewed by Stripe.';
    } else {
      summary.message = 'Please complete the onboarding process.';
    }

    return summary;
  }
}

export const initStripeConnectAccountModel = (sequelize: Sequelize): typeof StripeConnectAccount => {
  StripeConnectAccount.init({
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

    // Stripe Connect Details
    stripeAccountId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true
      }
    },
    accountType: {
      type: DataTypes.ENUM('express', 'standard', 'custom'),
      allowNull: false,
      defaultValue: 'express',
      validate: {
        isIn: [['express', 'standard', 'custom']]
      }
    },

    // Account Status
    status: {
      type: DataTypes.ENUM('pending', 'active', 'restricted', 'rejected', 'inactive'),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'active', 'restricted', 'rejected', 'inactive']]
      }
    },
    chargesEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    payoutsEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    detailsSubmitted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },

    // Business Information (cached from Stripe)
    businessName: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    businessType: {
      type: DataTypes.ENUM('individual', 'company', 'non_profit', 'government_entity'),
      allowNull: true
    },
    country: {
      type: DataTypes.STRING(2),
      allowNull: false,
      validate: {
        len: [2, 2]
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

    // Verification Status
    requiresAction: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    requiresActionFields: {
      type: DataTypes.JSON,
      allowNull: true
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'requires_action'),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'verified', 'requires_action']]
      }
    },

    // Capabilities
    capabilities: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {}
    },

    // Settings
    defaultCurrency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        len: [3, 3]
      }
    },
    statementDescriptor: {
      type: DataTypes.STRING(22),
      allowNull: true,
      validate: {
        len: [0, 22]
      }
    },

    // Platform Fees (your revenue)
    platformFeePercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 2.5,
      validate: {
        min: 0,
        max: 100
      }
    },
    platformFeeFixed: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
      validate: {
        min: 0
      }
    },

    // Onboarding
    onboardingCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    onboardingUrl: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    // Metadata
    lastSyncAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'stripe_connect_accounts',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      },
      {
        unique: true,
        fields: ['stripe_account_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['charges_enabled']
      },
      {
        fields: ['payouts_enabled']
      },
      {
        fields: ['country']
      },
      {
        fields: ['onboarding_completed']
      },
      {
        fields: ['last_sync_at']
      }
    ]
  });

  return StripeConnectAccount;
};

export default StripeConnectAccount;
