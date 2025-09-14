const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Customer = sequelize.define('Customer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  // Owning user
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // Company Information
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  companyName: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'company_name'
  },
  contactPerson: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'contact_person'
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
      notEmpty: true
    }
  },
  // Contact Information
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  website: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  taxNumber: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'tax_number'
  },
  
  // Address Information
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  billingAddressLine1: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'billing_address_line1'
  },
  billingCity: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'billing_city'
  },
  billingState: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'billing_state'
  },
  billingPostalCode: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'billing_postal_code'
  },
  billingCountry: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'billing_country'
  },
  shippingAddressLine1: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'shipping_address_line1'
  },
  shippingCity: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'shipping_city'
  },
  shippingState: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'shipping_state'
  },
  shippingPostalCode: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'shipping_postal_code'
  },
  shippingCountry: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'shipping_country'
  },
  
  // Business Settings
  paymentTerms: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 30,
    field: 'payment_terms'
  },
  creditLimit: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'credit_limit'
  },
  currency: {
    type: DataTypes.STRING(3),
    allowNull: true,
    defaultValue: 'USD'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'suspended'),
    allowNull: true,
    defaultValue: 'active'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'customers',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['email']
    }
  ]
});

module.exports = Customer;
