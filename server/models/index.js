const User = require('./User');
const Invoice = require('./Invoice');
const LineItem = require('./LineItem');
const CompanyProfile = require('./CompanyProfile');
const Customer = require('./Customer');

// Define relationships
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

module.exports = {
  User,
  Invoice,
  LineItem,
  CompanyProfile,
  Customer
};
