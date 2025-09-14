'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('CompanyProfiles', {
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
      email: {
        type: Sequelize.STRING,
        allowNull: false
      },
      phone: {
        type: Sequelize.STRING,
        allowNull: true
      },
      website: {
        type: Sequelize.STRING,
        allowNull: true
      },
      taxNumber: {
        type: Sequelize.STRING,
        allowNull: true
      },
      addressLine1: {
        type: Sequelize.STRING,
        allowNull: false
      },
      addressLine2: {
        type: Sequelize.STRING,
        allowNull: true
      },
      city: {
        type: Sequelize.STRING,
        allowNull: false
      },
      state: {
        type: Sequelize.STRING,
        allowNull: false
      },
      postalCode: {
        type: Sequelize.STRING,
        allowNull: false
      },
      country: {
        type: Sequelize.STRING,
        allowNull: false
      },
      logoUrl: {
        type: Sequelize.STRING,
        allowNull: true
      },
      primaryColor: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: '#3B82F6'
      },
      secondaryColor: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: '#6B7280'
      },
      fontFamily: {
        type: Sequelize.ENUM('Inter', 'Roboto', 'Open Sans', 'Playfair Display'),
        allowNull: false,
        defaultValue: 'Inter'
      },
      defaultCurrency: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'USD'
      },
      defaultPaymentTerms: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 30
      },
      invoiceNumberFormat: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'INV-{YYYY}-{NNNN}'
      },
      nextInvoiceNumber: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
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

    // Add unique constraint on userId
    await queryInterface.addIndex('CompanyProfiles', ['userId'], {
      unique: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('CompanyProfiles');
  }
};
