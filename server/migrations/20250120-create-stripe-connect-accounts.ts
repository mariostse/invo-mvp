'use strict';

module.exports = {
  up: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.createTable('stripe_connect_accounts', {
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

      // Stripe Connect Details
      stripe_account_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      account_type: {
        type: Sequelize.ENUM('express', 'standard', 'custom'),
        allowNull: false,
        defaultValue: 'express'
      },

      // Account Status
      status: {
        type: Sequelize.ENUM('pending', 'active', 'restricted', 'rejected', 'inactive'),
        allowNull: false,
        defaultValue: 'pending'
      },
      charges_enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      payouts_enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      details_submitted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },

      // Business Information (cached from Stripe)
      business_name: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      business_type: {
        type: Sequelize.ENUM('individual', 'company', 'non_profit', 'government_entity'),
        allowNull: true
      },
      country: {
        type: Sequelize.STRING(2),
        allowNull: false
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD'
      },

      // Verification Status
      requires_action: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      requires_action_fields: {
        type: Sequelize.JSON,
        allowNull: true
      },
      verification_status: {
        type: Sequelize.ENUM('pending', 'verified', 'requires_action'),
        allowNull: false,
        defaultValue: 'pending'
      },

      // Capabilities
      capabilities: {
        type: Sequelize.JSON,
        allowNull: true
      },

      // Settings
      default_currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD'
      },
      statement_descriptor: {
        type: Sequelize.STRING(22),
        allowNull: true
      },

      // Platform Fees (your revenue)
      platform_fee_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 2.5
      },
      platform_fee_fixed: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 30 // $0.30 in cents
      },

      // Onboarding
      onboarding_completed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      onboarding_url: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      // Metadata
      last_sync_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      metadata: {
        type: Sequelize.JSON,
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
    await queryInterface.addIndex('stripe_connect_accounts', ['user_id'], { unique: true });
    await queryInterface.addIndex('stripe_connect_accounts', ['stripe_account_id'], { unique: true });
    await queryInterface.addIndex('stripe_connect_accounts', ['status']);
    await queryInterface.addIndex('stripe_connect_accounts', ['charges_enabled']);
    await queryInterface.addIndex('stripe_connect_accounts', ['payouts_enabled']);
    await queryInterface.addIndex('stripe_connect_accounts', ['country']);
    await queryInterface.addIndex('stripe_connect_accounts', ['onboarding_completed']);
    await queryInterface.addIndex('stripe_connect_accounts', ['last_sync_at']);
  },

  down: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.dropTable('stripe_connect_accounts');
  }
};
