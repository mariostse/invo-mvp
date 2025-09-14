'use strict';

module.exports = {
  up: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.createTable('payments', {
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
      invoice_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'invoices',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'customers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD'
      },
      
      // Payment Details
      payment_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_DATE')
      },
      payment_method: {
        type: Sequelize.ENUM('stripe', 'manual', 'bank_transfer', 'check', 'cash', 'paypal', 'credit_card'),
        allowNull: false,
        defaultValue: 'stripe'
      },
      status: {
        type: Sequelize.ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending'
      },
      
      // Stripe Integration
      stripe_payment_intent_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
        unique: true
      },
      stripe_session_id: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      stripe_charge_id: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      
      // Additional Information
      reference: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      receipt_number: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true
      },
      
      // Refund Information
      refund_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true
      },
      refund_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      refund_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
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
    await queryInterface.addIndex('payments', ['user_id']);
    await queryInterface.addIndex('payments', ['invoice_id']);
    await queryInterface.addIndex('payments', ['customer_id']);
    await queryInterface.addIndex('payments', ['payment_date']);
    await queryInterface.addIndex('payments', ['status']);
    await queryInterface.addIndex('payments', ['payment_method']);
    await queryInterface.addIndex('payments', ['stripe_payment_intent_id'], { unique: true });
    await queryInterface.addIndex('payments', ['receipt_number'], { unique: true });
    await queryInterface.addIndex('payments', ['deleted_at']);
  },

  down: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.dropTable('payments');
  }
};
