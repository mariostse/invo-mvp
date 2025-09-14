'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('InvoiceTemplates', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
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
      description: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      category: {
        type: Sequelize.ENUM('modern', 'classic', 'minimal', 'custom'),
        allowNull: false,
        defaultValue: 'modern'
      },
      htmlTemplate: {
        type: Sequelize.TEXT('long'),
        allowNull: false
      },
      cssStyles: {
        type: Sequelize.TEXT('long'),
        allowNull: false
      },
      previewImage: {
        type: Sequelize.STRING,
        allowNull: true
      },
      isCustomizable: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      isDefault: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      usageCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      lastUsed: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Add indexes for better performance
    await queryInterface.addIndex('InvoiceTemplates', ['userId']);
    await queryInterface.addIndex('InvoiceTemplates', ['category']);
    await queryInterface.addIndex('InvoiceTemplates', ['isDefault']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('InvoiceTemplates');
  }
};
