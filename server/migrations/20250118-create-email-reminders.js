'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('EmailReminders', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      invoiceId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Invoices',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      customerId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Customers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      type: {
        type: Sequelize.ENUM('before_due', 'on_due', 'after_due', 'final_notice'),
        allowNull: false
      },
      daysOffset: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      emailTemplateId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'EmailTemplates',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      customSubject: {
        type: Sequelize.STRING,
        allowNull: true
      },
      customMessage: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      scheduledDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      sentDate: {
        type: Sequelize.DATE,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'sent', 'failed', 'cancelled'),
        allowNull: false,
        defaultValue: 'scheduled'
      },
      failureReason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      attemptCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      messageId: {
        type: Sequelize.STRING,
        allowNull: true
      },
      opened: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      clicked: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for performance
    await queryInterface.addIndex('EmailReminders', ['userId']);
    await queryInterface.addIndex('EmailReminders', ['invoiceId']);
    await queryInterface.addIndex('EmailReminders', ['customerId']);
    await queryInterface.addIndex('EmailReminders', ['status']);
    await queryInterface.addIndex('EmailReminders', ['scheduledDate']);
    await queryInterface.addIndex('EmailReminders', ['type']);
    await queryInterface.addIndex('EmailReminders', ['emailTemplateId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('EmailReminders');
  }
};
