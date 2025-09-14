import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/sequelize';

export interface EmailTemplateAttributes {
  id: number;
  userId: number;
  name: string;
  type: 'invoice' | 'reminder' | 'receipt' | 'welcome' | 'custom';
  // Template Content
  subject: string;
  htmlBody: string;
  textBody: string;
  // Variables
  availableVariables: string[]; // {{customer.name}}, {{invoice.number}}, etc.
  // Settings
  isDefault: boolean;
  isActive: boolean;
  // Usage
  lastUsed?: Date;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailTemplateCreationAttributes extends Omit<EmailTemplateAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class EmailTemplate extends Model<EmailTemplateAttributes, EmailTemplateCreationAttributes> implements EmailTemplateAttributes {
  public id!: number;
  public userId!: number;
  public name!: string;
  public type!: 'invoice' | 'reminder' | 'receipt' | 'welcome' | 'custom';
  public subject!: string;
  public htmlBody!: string;
  public textBody!: string;
  public availableVariables!: string[];
  public isDefault!: boolean;
  public isActive!: boolean;
  public lastUsed?: Date;
  public usageCount!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

EmailTemplate.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    name: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.ENUM('invoice', 'reminder', 'receipt', 'welcome', 'custom'), allowNull: false, defaultValue: 'invoice' },
    subject: { type: DataTypes.STRING, allowNull: false },
    htmlBody: { type: DataTypes.TEXT('long'), allowNull: false },
    textBody: { type: DataTypes.TEXT('long'), allowNull: false },
    availableVariables: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    isDefault: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    lastUsed: { type: DataTypes.DATE, allowNull: true },
    usageCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { 
    sequelize, 
    tableName: 'EmailTemplates', 
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['type'] },
      { fields: ['isDefault'] },
      { fields: ['isActive'] }
    ]
  }
);

export default EmailTemplate;
