import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/sequelize';

export interface EmailReminderAttributes {
  id: number;
  invoiceId: number;
  customerId: number;
  userId: number;
  
  // Reminder Configuration
  type: 'before_due' | 'on_due' | 'after_due' | 'final_notice';
  daysOffset: number; // -7 (before), 0 (on due), +7, +14, +30 (after)
  
  // Template and Content
  emailTemplateId: number;
  customSubject?: string;
  customMessage?: string;
  
  // Scheduling
  scheduledDate: Date;
  sentDate?: Date;
  
  // Status
  status: 'scheduled' | 'sent' | 'failed' | 'cancelled';
  failureReason?: string;
  attemptCount: number;
  
  // Delivery Tracking
  messageId?: string;
  opened: boolean;
  clicked: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailReminderCreationAttributes extends Omit<EmailReminderAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class EmailReminder extends Model<EmailReminderAttributes, EmailReminderCreationAttributes> implements EmailReminderAttributes {
  public id!: number;
  public invoiceId!: number;
  public customerId!: number;
  public userId!: number;
  public type!: 'before_due' | 'on_due' | 'after_due' | 'final_notice';
  public daysOffset!: number;
  public emailTemplateId!: number;
  public customSubject?: string;
  public customMessage?: string;
  public scheduledDate!: Date;
  public sentDate?: Date;
  public status!: 'scheduled' | 'sent' | 'failed' | 'cancelled';
  public failureReason?: string;
  public attemptCount!: number;
  public messageId?: string;
  public opened!: boolean;
  public clicked!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

EmailReminder.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    invoiceId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Invoices', key: 'id' } },
    customerId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Customers', key: 'id' } },
    userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    type: { type: DataTypes.ENUM('before_due', 'on_due', 'after_due', 'final_notice'), allowNull: false },
    daysOffset: { type: DataTypes.INTEGER, allowNull: false },
    emailTemplateId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'EmailTemplates', key: 'id' } },
    customSubject: { type: DataTypes.STRING, allowNull: true },
    customMessage: { type: DataTypes.TEXT, allowNull: true },
    scheduledDate: { type: DataTypes.DATE, allowNull: false },
    sentDate: { type: DataTypes.DATE, allowNull: true },
    status: { type: DataTypes.ENUM('scheduled', 'sent', 'failed', 'cancelled'), allowNull: false, defaultValue: 'scheduled' },
    failureReason: { type: DataTypes.TEXT, allowNull: true },
    attemptCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    messageId: { type: DataTypes.STRING, allowNull: true },
    opened: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    clicked: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { 
    sequelize, 
    tableName: 'EmailReminders', 
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['invoiceId'] },
      { fields: ['customerId'] },
      { fields: ['status'] },
      { fields: ['scheduledDate'] },
      { fields: ['type'] },
      { fields: ['emailTemplateId'] }
    ]
  }
);

export default EmailReminder;
