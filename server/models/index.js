const User = require('./User');
const Customer = require('./Customer');
const Invoice = require('./Invoice');
const LineItem = require('./LineItem');
const CompanyProfile = require('./CompanyProfile');
const Payment = require('./Payment');

// Define relationships
// User-Customer relationship
User.hasMany(Customer, {
  foreignKey: 'userId',
  as: 'customers',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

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

Invoice.belongsTo(Customer, {
  foreignKey: 'customerId',
  as: 'customer'
});

Invoice.hasMany(LineItem, {
  foreignKey: 'invoiceId',
  as: 'lineItems',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

LineItem.belongsTo(Invoice, {
  foreignKey: 'invoiceId',
  as: 'invoice'
});

// User-Invoice relationship
User.hasMany(Invoice, {
  foreignKey: 'userId',
  as: 'invoices',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

Invoice.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// User-CompanyProfile relationship
User.hasOne(CompanyProfile, {
  foreignKey: 'userId',
  as: 'companyProfile',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

CompanyProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Payment relationships
Payment.belongsTo(Invoice, {
  foreignKey: 'invoiceId',
  as: 'invoice'
});

Payment.belongsTo(Customer, {
  foreignKey: 'customerId',
  as: 'customer'
});

Invoice.hasMany(Payment, {
  foreignKey: 'invoiceId',
  as: 'payments',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

Customer.hasMany(Payment, {
  foreignKey: 'customerId',
  as: 'payments',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

module.exports = {
  User,
  Customer,
  Invoice,
  LineItem,
  CompanyProfile,
  Payment
};
