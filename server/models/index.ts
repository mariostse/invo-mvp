import { Sequelize } from 'sequelize';
import { initUserModel } from './User';
import { initInvoiceModel } from './Invoice';
import { initInvoiceItemModel } from './InvoiceItem';

// Initialize all models
export const initializeModels = (sequelize: Sequelize) => {
  const User = initUserModel(sequelize);
  const Invoice = initInvoiceModel(sequelize);
  const InvoiceItem = initInvoiceItemModel(sequelize);

  // Define associations
  // User associations
  User.hasMany(Invoice, {
    foreignKey: 'userId',
    as: 'invoices',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Invoice associations
  Invoice.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });

  Invoice.hasMany(InvoiceItem, {
    foreignKey: 'invoiceId',
    as: 'invoiceItems',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // InvoiceItem associations
  InvoiceItem.belongsTo(Invoice, {
    foreignKey: 'invoiceId',
    as: 'invoice'
  });

  return {
    User,
    Invoice,
    InvoiceItem
  };
};

// Export individual models for direct import if needed
export { default as User } from './User';
export { default as Invoice } from './Invoice';
export { default as InvoiceItem } from './InvoiceItem';

// Export types for use in other parts of the application
export type { UserAttributes, UserCreationAttributes } from './User';
export type { InvoiceAttributes, InvoiceCreationAttributes } from './Invoice';
export type { InvoiceItemAttributes, InvoiceItemCreationAttributes } from './InvoiceItem';
