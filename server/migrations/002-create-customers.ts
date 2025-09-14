'use strict';

module.exports = {
  up: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.createTable('customers', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      
      // Company Information
      company_name: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      contact_person: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      phone: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      website: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      tax_number: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      
      // Billing Address
      billing_address_line1: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      billing_address_line2: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      billing_city: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      billing_state: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      billing_postal_code: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      billing_country: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      
      // Shipping Address
      shipping_address_line1: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      shipping_address_line2: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      shipping_city: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      shipping_state: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      shipping_postal_code: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      shipping_country: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      
      // Business Settings
      payment_terms: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 30
      },
      credit_limit: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD'
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'archived'),
        allowNull: false,
        defaultValue: 'active'
      },
      
      // Timestamps
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Add indexes for performance
    await queryInterface.addIndex('customers', ['email'], { unique: true });
    await queryInterface.addIndex('customers', ['user_id']);
    await queryInterface.addIndex('customers', ['status']);
    await queryInterface.addIndex('customers', ['company_name']);
    await queryInterface.addIndex('customers', ['deleted_at']);
  },

  down: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.dropTable('customers');
  }
};
