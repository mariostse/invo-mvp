'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('ReminderSchedules', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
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
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      isDefault: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      beforeDueReminders: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: []
      },
      onDueReminder: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      afterDueReminders: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: []
      },
      escalationEnabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      escalationEmail: {
        type: Sequelize.STRING,
        allowNull: true
      },
      escalationAfterDays: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 30
      },
      applyToAllCustomers: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      excludedCustomerIds: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: []
      },
      minimumAmount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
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
    await queryInterface.addIndex('ReminderSchedules', ['userId']);
    await queryInterface.addIndex('ReminderSchedules', ['isDefault']);
    await queryInterface.addIndex('ReminderSchedules', ['isActive']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('ReminderSchedules');
  }
};
