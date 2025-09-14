import { Model, DataTypes, Sequelize } from 'sequelize';

export interface EmailAnalyticsAttributes {
  id: number;
  emailDeliveryId: number;
  invoiceId: number;
  customerId: number;
  userId: number;
  
  // Tracking Events
  sentAt: Date;
  deliveredAt?: Date;
  firstOpenedAt?: Date;
  lastOpenedAt?: Date;
  firstClickedAt?: Date;
  lastClickedAt?: Date;
  
  // Metrics
  openCount: number;
  clickCount: number;
  uniqueClickCount: number;
  
  // Device and Location Data
  deviceType?: 'desktop' | 'mobile' | 'tablet';
  emailClient?: string;
  operatingSystem?: string;
  location?: string;
  ipAddress?: string;
  userAgent?: string;
  
  // Conversion Tracking
  paymentInitiatedAt?: Date;
  paymentCompletedAt?: Date;
  conversionValue?: number;
  
  // Engagement Metrics
  timeToFirstOpen?: number; // minutes
  timeToFirstClick?: number; // minutes
  totalTimeSpent?: number; // seconds
  scrollDepth?: number; // percentage
  
  // UTM Parameters
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailAnalyticsCreationAttributes extends Omit<EmailAnalyticsAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class EmailAnalytics extends Model<EmailAnalyticsAttributes, EmailAnalyticsCreationAttributes> implements EmailAnalyticsAttributes {
  public id!: number;
  public emailDeliveryId!: number;
  public invoiceId!: number;
  public customerId!: number;
  public userId!: number;
  
  // Tracking Events
  public sentAt!: Date;
  public deliveredAt?: Date;
  public firstOpenedAt?: Date;
  public lastOpenedAt?: Date;
  public firstClickedAt?: Date;
  public lastClickedAt?: Date;
  
  // Metrics
  public openCount!: number;
  public clickCount!: number;
  public uniqueClickCount!: number;
  
  // Device and Location Data
  public deviceType?: 'desktop' | 'mobile' | 'tablet';
  public emailClient?: string;
  public operatingSystem?: string;
  public location?: string;
  public ipAddress?: string;
  public userAgent?: string;
  
  // Conversion Tracking
  public paymentInitiatedAt?: Date;
  public paymentCompletedAt?: Date;
  public conversionValue?: number;
  
  // Engagement Metrics
  public timeToFirstOpen?: number;
  public timeToFirstClick?: number;
  public totalTimeSpent?: number;
  public scrollDepth?: number;
  
  // UTM Parameters
  public utmSource?: string;
  public utmMedium?: string;
  public utmCampaign?: string;
  public utmContent?: string;
  public utmTerm?: string;
  
  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initializeEmailAnalytics = (sequelize: Sequelize) => {
  EmailAnalytics.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      emailDeliveryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'EmailDeliveries',
          key: 'id',
        },
      },
      invoiceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Invoices',
          key: 'id',
        },
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Customers',
          key: 'id',
        },
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      
      // Tracking Events
      sentAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      deliveredAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      firstOpenedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      lastOpenedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      firstClickedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      lastClickedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      
      // Metrics
      openCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      clickCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      uniqueClickCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      
      // Device and Location Data
      deviceType: {
        type: DataTypes.ENUM('desktop', 'mobile', 'tablet'),
        allowNull: true,
      },
      emailClient: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      operatingSystem: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      ipAddress: {
        type: DataTypes.STRING(45), // IPv6 support
        allowNull: true,
      },
      userAgent: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      
      // Conversion Tracking
      paymentInitiatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      paymentCompletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      conversionValue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      
      // Engagement Metrics
      timeToFirstOpen: {
        type: DataTypes.INTEGER, // minutes
        allowNull: true,
      },
      timeToFirstClick: {
        type: DataTypes.INTEGER, // minutes
        allowNull: true,
      },
      totalTimeSpent: {
        type: DataTypes.INTEGER, // seconds
        allowNull: true,
      },
      scrollDepth: {
        type: DataTypes.INTEGER, // percentage 0-100
        allowNull: true,
      },
      
      // UTM Parameters
      utmSource: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      utmMedium: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      utmCampaign: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      utmContent: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      utmTerm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: 'EmailAnalytics',
      timestamps: true,
      indexes: [
        {
          name: 'idx_email_delivery_id',
          fields: ['emailDeliveryId'],
        },
        {
          name: 'idx_invoice_id',
          fields: ['invoiceId'],
        },
        {
          name: 'idx_customer_id',
          fields: ['customerId'],
        },
        {
          name: 'idx_user_id',
          fields: ['userId'],
        },
        {
          name: 'idx_sent_at',
          fields: ['sentAt'],
        },
        {
          name: 'idx_first_opened_at',
          fields: ['firstOpenedAt'],
        },
        {
          name: 'idx_device_type',
          fields: ['deviceType'],
        },
        {
          name: 'idx_email_client',
          fields: ['emailClient'],
        },
        {
          name: 'idx_conversion_value',
          fields: ['conversionValue'],
        },
      ],
    }
  );

  return EmailAnalytics;
};

export default EmailAnalytics;
