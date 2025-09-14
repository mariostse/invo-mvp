import { Sequelize } from 'sequelize';
import { initUserModel } from './User';
import { initCustomerModel } from './Customer';
import { initInvoiceModel } from './Invoice';
import { initInvoiceItemModel } from './InvoiceItem';
import { initPaymentModel } from './Payment';
import { initStripeConnectAccountModel } from './StripeConnectAccount';
import { initConnectedPaymentModel } from './ConnectedPayment';
import EmailTemplate from './EmailTemplate';
import EmailDelivery from './EmailDelivery';
import EmailReminder from './EmailReminder';
import ReminderSchedule from './ReminderSchedule';

// Initialize all models
export const initializeModels = (sequelize: Sequelize) => {
  const User = initUserModel(sequelize);
  const Customer = initCustomerModel(sequelize);
  const Invoice = initInvoiceModel(sequelize);
  const InvoiceItem = initInvoiceItemModel(sequelize);
  const Payment = initPaymentModel(sequelize);
  const StripeConnectAccount = initStripeConnectAccountModel(sequelize);
  const ConnectedPayment = initConnectedPaymentModel(sequelize);
  const EmailTemplateModel = EmailTemplate;
  const EmailDeliveryModel = EmailDelivery;
  const EmailReminderModel = EmailReminder;
  const ReminderScheduleModel = ReminderSchedule;

  // Define associations
  // User associations
  User.hasMany(Customer, {
    foreignKey: 'userId',
    as: 'customers',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  User.hasMany(Invoice, {
    foreignKey: 'userId',
    as: 'invoices',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  User.hasMany(Payment, {
    foreignKey: 'userId',
    as: 'payments',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  User.hasMany(EmailTemplate, {
    foreignKey: 'userId',
    as: 'emailTemplates',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  User.hasMany(EmailReminder, {
    foreignKey: 'userId',
    as: 'emailReminders',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  User.hasMany(ReminderSchedule, {
    foreignKey: 'userId',
    as: 'reminderSchedules',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Stripe Connect Account associations
  User.hasOne(StripeConnectAccount, {
    foreignKey: 'userId',
    as: 'stripeConnectAccount',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Customer associations
  Customer.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  Customer.hasMany(Invoice, {
    foreignKey: 'customerId',
    as: 'invoices',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
  });

  Customer.hasMany(Payment, {
    foreignKey: 'customerId',
    as: 'payments',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
  });

  Customer.hasMany(EmailDelivery, {
    foreignKey: 'customerId',
    as: 'emailDeliveries',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  Customer.hasMany(EmailReminder, {
    foreignKey: 'customerId',
    as: 'emailReminders',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Invoice associations
  Invoice.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  Invoice.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
  });

  Invoice.hasMany(InvoiceItem, {
    foreignKey: 'invoiceId',
    as: 'invoiceItems',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  Invoice.hasMany(Payment, {
    foreignKey: 'invoiceId',
    as: 'payments',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
  });

  Invoice.hasMany(EmailDelivery, {
    foreignKey: 'invoiceId',
    as: 'emailDeliveries',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  Invoice.hasMany(EmailReminder, {
    foreignKey: 'invoiceId',
    as: 'emailReminders',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Connected Payment associations
  Invoice.hasOne(ConnectedPayment, {
    foreignKey: 'invoiceId',
    as: 'connectedPayment',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
  });

  // InvoiceItem associations
  InvoiceItem.belongsTo(Invoice, {
    foreignKey: 'invoiceId',
    as: 'invoice'
  });

  // Payment associations
  Payment.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  Payment.belongsTo(Invoice, {
    foreignKey: 'invoiceId',
    as: 'invoice'
  });

  Payment.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
  });

  // Connected Payment reverse associations
  ConnectedPayment.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  ConnectedPayment.belongsTo(Invoice, {
    foreignKey: 'invoiceId',
    as: 'invoice'
  });

  ConnectedPayment.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
  });

  ConnectedPayment.belongsTo(StripeConnectAccount, {
    foreignKey: 'stripeConnectAccountId',
    as: 'stripeConnectAccount'
  });

  // EmailTemplate associations
  EmailTemplate.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  EmailReminder.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  EmailReminder.belongsTo(Invoice, {
    foreignKey: 'invoiceId',
    as: 'invoice'
  });

  EmailReminder.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
  });

  EmailReminder.belongsTo(EmailTemplate, {
    foreignKey: 'emailTemplateId',
    as: 'emailTemplate'
  });

  ReminderSchedule.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  // EmailDelivery associations
  EmailDelivery.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  EmailDelivery.belongsTo(Invoice, {
    foreignKey: 'invoiceId',
    as: 'invoice'
  });

  EmailDelivery.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
  });

  return {
    User,
    Customer,
    Invoice,
    InvoiceItem,
    Payment,
    StripeConnectAccount,
    ConnectedPayment,
    EmailTemplate: EmailTemplateModel,
    EmailDelivery: EmailDeliveryModel,
    EmailReminder: EmailReminderModel,
    ReminderSchedule: ReminderScheduleModel
  };
};

// Export individual models for direct import if needed
export { default as User } from './User';
export { default as Customer } from './Customer';
export { default as Invoice } from './Invoice';
export { default as InvoiceItem } from './InvoiceItem';
export { default as Payment } from './Payment';
export { default as StripeConnectAccount } from './StripeConnectAccount';
export { default as ConnectedPayment } from './ConnectedPayment';
export { default as EmailTemplate } from './EmailTemplate';
export { default as EmailDelivery } from './EmailDelivery';
export { default as EmailReminder } from './EmailReminder';
export { default as ReminderSchedule } from './ReminderSchedule';

// Export types for use in other parts of the application
export type { UserAttributes, UserCreationAttributes } from './User';
export type { CustomerAttributes, CustomerCreationAttributes } from './Customer';
export type { InvoiceAttributes, InvoiceCreationAttributes } from './Invoice';
export type { InvoiceItemAttributes, InvoiceItemCreationAttributes } from './InvoiceItem';
export type { PaymentAttributes, PaymentCreationAttributes } from './Payment';
export type { StripeConnectAccountAttributes, StripeConnectAccountCreationAttributes } from './StripeConnectAccount';
export type { ConnectedPaymentAttributes, ConnectedPaymentCreationAttributes } from './ConnectedPayment';
export type { EmailTemplateAttributes, EmailTemplateCreationAttributes } from './EmailTemplate';
export type { EmailDeliveryAttributes, EmailDeliveryCreationAttributes } from './EmailDelivery';
