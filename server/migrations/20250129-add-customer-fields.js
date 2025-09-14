'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add new columns to the customers table
    await queryInterface.addColumn('customers', 'phone', {
      type: Sequelize.STRING(50),
      allowNull: true
    });

    await queryInterface.addColumn('customers', 'website', {
      type: Sequelize.STRING(255),
      allowNull: true
    });

    await queryInterface.addColumn('customers', 'tax_number', {
      type: Sequelize.STRING(100),
      allowNull: true
    });

    await queryInterface.addColumn('customers', 'notes', {
      type: Sequelize.TEXT,
      allowNull: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the added columns
    await queryInterface.removeColumn('customers', 'phone');
    await queryInterface.removeColumn('customers', 'website');
    await queryInterface.removeColumn('customers', 'tax_number');
    await queryInterface.removeColumn('customers', 'notes');
  }
};
