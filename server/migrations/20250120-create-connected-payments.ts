'use strict';

module.exports = {
  up: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.createTable('connected_payments', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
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
      stripe_connect_account_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'stripe_connect_accounts',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },

      // Payment Details
      amount: {
        type: Sequelize.INTEGER,
        allowNull: false // Amount in cents
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD'
      },

      // Stripe Connect Transaction
      stripe_payment_intent_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      stripe_charge_id: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      stripe_transfer_id: {
        type: Sequelize.STRING(50),
        allowNull: true
      },

      // Platform Revenue
      platform_fee_amount: {
        type: Sequelize.INTEGER,
        allowNull: false // Platform fee in cents
      },
      user_receive_amount: {
        type: Sequelize.INTEGER,
        allowNull: false // Amount user receives after fees in cents
      },

      // Status
      status: {
        type: Sequelize.ENUM('pending', 'processing', 'succeeded', 'failed', 'refunded'),
        allowNull: false,
        defaultValue: 'pending'
      },
      payment_method: {
        type: Sequelize.ENUM('card', 'ach', 'bank_transfer'),
        allowNull: false,
        defaultValue: 'card'
      },

      // Timing
      payment_date: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      transfer_date: {
        type: Sequelize.DATE,
        allowNull: true
      },

      // Failure Handling
      failure_code: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      failure_message: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      // Refunds
      refunded_amount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0 // Amount refunded in cents
      },
      refund_reason: {
        type: Sequelize.TEXT,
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
      }
    });

    // Add indexes for performance
    await queryInterface.addIndex('connected_payments', ['invoice_id'], { unique: true });
    await queryInterface.addIndex('connected_payments', ['user_id']);
    await queryInterface.addIndex('connected_payments', ['customer_id']);
    await queryInterface.addIndex('connected_payments', ['stripe_connect_account_id']);
    await queryInterface.addIndex('connected_payments', ['stripe_payment_intent_id'], { unique: true });
    await queryInterface.addIndex('connected_payments', ['stripe_charge_id'], { unique: true });
    await queryInterface.addIndex('connected_payments', ['status']);
    await queryInterface.addIndex('connected_payments', ['payment_date']);
    await queryInterface.addIndex('connected_payments', ['payment_method']);
  },

  down: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.dropTable('connected_payments');
  }
};
