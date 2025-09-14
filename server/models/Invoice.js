const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

// Define associations after all models are loaded
const defineAssociations = (models) => {
  if (models.Customer) {
    Invoice.belongsTo(models.Customer, {
      foreignKey: 'customerId',
      as: 'customer'
    });
  }
  
  if (models.User) {
    Invoice.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  }
  
  if (models.Payment) {
    Invoice.hasMany(models.Payment, {
      foreignKey: 'invoiceId',
      as: 'payments'
    });
  }
  
  if (models.LineItem) {
    Invoice.hasMany(models.LineItem, {
      foreignKey: 'invoiceId',
      as: 'lineItems'
    });
  }
};

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  customerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  invoiceNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 50]
    }
  },
  templateId: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'modern',
    validate: {
      notEmpty: true
    }
  },
  status: {
    type: DataTypes.ENUM('Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'),
    allowNull: false,
    defaultValue: 'Draft',
    validate: {
      isIn: [['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled']]
    }
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: true,
      notNull: true,
      isFutureDate(value) {
        if (new Date(value) <= new Date()) {
          throw new Error('Due date must be in the future');
        }
      }
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  tax: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  }
}, {
  tableName: 'invoices',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeUpdate: (invoice, options) => {
      // Prevent updates to paid invoices
      if (invoice._previousDataValues && invoice._previousDataValues.status === 'Paid') {
        throw new Error('Cannot modify a paid invoice. Paid invoices are immutable for financial record integrity.');
      }
    },
    beforeDestroy: (invoice, options) => {
      // Prevent deletion of paid invoices
      if (invoice.status === 'Paid') {
        throw new Error('Cannot delete a paid invoice. Paid invoices are immutable for financial record integrity.');
      }
    }
  },
  indexes: [
    {
      unique: true,
      fields: ['invoice_number']
    },
    {
      fields: ['customer_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['due_date']
    },
    {
      fields: ['template_id']
    }
  ]
});

module.exports = Invoice;
module.exports.defineAssociations = defineAssociations;
