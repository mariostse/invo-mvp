import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/sequelize';

export interface EmailDeliveryAttributes {
  id: number;
  invoiceId: number;
  customerId: number;
  // Email Details
  recipient: string;
  subject: string;
  templateType: string;
  messageId: string; // SendGrid message ID
  // Status Tracking
  status: 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'failed';
  sentAt: Date;
  deliveredAt?: Date;
  openedAt?: Date;
  clickedAt?: Date;
  failureReason?: string;
  // Metadata
  userAgent?: string;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailDeliveryCreationAttributes extends Omit<EmailDeliveryAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class EmailDelivery extends Model<EmailDeliveryAttributes, EmailDeliveryCreationAttributes> implements EmailDeliveryAttributes {
  public id!: number;
  public invoiceId!: number;
  public customerId!: number;
  public recipient!: string;
  public subject!: string;
  public templateType!: string;
  public messageId!: string;
  public status!: 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'failed';
  public sentAt!: Date;
  public deliveredAt?: Date;
  public openedAt?: Date;
  public clickedAt?: Date;
  public failureReason?: string;
  public userAgent?: string;
  public ipAddress?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

EmailDelivery.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    invoiceId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Invoices', key: 'id' } },
    customerId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Customers', key: 'id' } },
    recipient: { type: DataTypes.STRING, allowNull: false, validate: { isEmail: true } },
    subject: { type: DataTypes.STRING, allowNull: false },
    templateType: { type: DataTypes.STRING, allowNull: false },
    messageId: { type: DataTypes.STRING, allowNull: false, unique: true },
    status: { type: DataTypes.ENUM('sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed'), allowNull: false, defaultValue: 'sent' },
    sentAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    deliveredAt: { type: DataTypes.DATE, allowNull: true },
    openedAt: { type: DataTypes.DATE, allowNull: true },
    clickedAt: { type: DataTypes.DATE, allowNull: true },
    failureReason: { type: DataTypes.TEXT, allowNull: true },
    userAgent: { type: DataTypes.STRING, allowNull: true },
    ipAddress: { type: DataTypes.STRING, allowNull: true },
  },
  { 
    sequelize, 
    tableName: 'EmailDeliveries', 
    timestamps: true,
    indexes: [
      { fields: ['invoiceId'] },
      { fields: ['customerId'] },
      { fields: ['messageId'] },
      { fields: ['status'] },
      { fields: ['sentAt'] }
    ]
  }
);

export default EmailDelivery;
