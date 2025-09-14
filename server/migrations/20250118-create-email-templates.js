'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('EmailTemplates', {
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
      type: {
        type: Sequelize.ENUM('invoice', 'reminder', 'receipt', 'welcome', 'custom'),
        allowNull: false,
        defaultValue: 'invoice'
      },
      subject: {
        type: Sequelize.STRING,
        allowNull: false
      },
      htmlBody: {
        type: Sequelize.TEXT('long'),
        allowNull: false
      },
      textBody: {
        type: Sequelize.TEXT('long'),
        allowNull: false
      },
      availableVariables: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: []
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
      lastUsed: {
        type: Sequelize.DATE,
        allowNull: true
      },
      usageCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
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
    await queryInterface.addIndex('EmailTemplates', ['userId']);
    await queryInterface.addIndex('EmailTemplates', ['type']);
    await queryInterface.addIndex('EmailTemplates', ['isDefault']);
    await queryInterface.addIndex('EmailTemplates', ['isActive']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('EmailTemplates');
  }
};
