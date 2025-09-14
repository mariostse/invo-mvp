const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const CompanyProfile = sequelize.define('CompanyProfile', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  website: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isUrl: {
        msg: 'Website must be a valid URL'
      }
    },
    set(value) {
      // Allow empty strings by setting them to null
      if (value === '' || value === null || value === undefined) {
        this.setDataValue('website', null);
      } else {
        // Auto-add https:// if missing
        if (!/^https?:\/\//i.test(value)) {
          this.setDataValue('website', 'https://' + value);
        } else {
          this.setDataValue('website', value);
        }
      }
    }
  },
  taxNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  addressLine1: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  addressLine2: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  state: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  postalCode: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  country: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  logoUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  primaryColor: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '#10b981',
    validate: {
      is: /^#[0-9A-F]{6}$/i,
    },
  },
  secondaryColor: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '#059669',
    validate: {
      is: /^#[0-9A-F]{6}$/i,
    },
  },
  fontFamily: {
    type: DataTypes.ENUM('Inter', 'Roboto', 'Open Sans', 'Playfair Display'),
    allowNull: false,
    defaultValue: 'Inter',
  },
  defaultCurrency: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'USD',
  },
  defaultPaymentTerms: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 30,
  },
  invoiceNumberFormat: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'INV-{YYYY}-{NNNN}',
  },
  nextInvoiceNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  tableName: 'company_profiles',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['userId'],
    },
  ],
});

module.exports = CompanyProfile;
