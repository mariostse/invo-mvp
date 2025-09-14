import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/sequelize';

export interface ReminderRule {
  daysOffset: number;
  emailTemplateId: number;
  enabled: boolean;
}

export interface ReminderScheduleAttributes {
  id: number;
  userId: number;
  name: string;
  
  // Schedule Configuration
  isDefault: boolean;
  isActive: boolean;
  
  // Reminder Rules
  beforeDueReminders: ReminderRule[]; // [-7, -3, -1] days
  onDueReminder: boolean;
  afterDueReminders: ReminderRule[]; // [+7, +14, +30] days
  
  // Escalation Settings
  escalationEnabled: boolean;
  escalationEmail?: string;
  escalationAfterDays: number;
  
  // Customer Filters
  applyToAllCustomers: boolean;
  excludedCustomerIds: number[];
  minimumAmount?: number; // Only remind for invoices above this amount
  
  createdAt: Date;
  updatedAt: Date;
}

export interface ReminderScheduleCreationAttributes extends Omit<ReminderScheduleAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class ReminderSchedule extends Model<ReminderScheduleAttributes, ReminderScheduleCreationAttributes> implements ReminderScheduleAttributes {
  public id!: number;
  public userId!: number;
  public name!: string;
  public isDefault!: boolean;
  public isActive!: boolean;
  public beforeDueReminders!: ReminderRule[];
  public onDueReminder!: boolean;
  public afterDueReminders!: ReminderRule[];
  public escalationEnabled!: boolean;
  public escalationEmail?: string;
  public escalationAfterDays!: number;
  public applyToAllCustomers!: boolean;
  public excludedCustomerIds!: number[];
  public minimumAmount?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ReminderSchedule.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    name: { type: DataTypes.STRING, allowNull: false },
    isDefault: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    beforeDueReminders: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    onDueReminder: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    afterDueReminders: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    escalationEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    escalationEmail: { type: DataTypes.STRING, allowNull: true },
    escalationAfterDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    applyToAllCustomers: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    excludedCustomerIds: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    minimumAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  },
  { 
    sequelize, 
    tableName: 'ReminderSchedules', 
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['isDefault'] },
      { fields: ['isActive'] }
    ]
  }
);

export default ReminderSchedule;
