'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if columns exist before adding them
    const tableDescription = await queryInterface.describeTable('customers');
    
    // Add credit_limit field
    if (!tableDescription.credit_limit) {
      await queryInterface.addColumn('customers', 'credit_limit', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      });
      console.log('Added column: credit_limit');
    } else {
      console.log('Column already exists: credit_limit');
    }
    
    // Add currency field
    if (!tableDescription.currency) {
      await queryInterface.addColumn('customers', 'currency', {
        type: Sequelize.STRING(3),
        allowNull: true,
        defaultValue: 'USD'
      });
      console.log('Added column: currency');
    } else {
      console.log('Column already exists: currency');
    }
    
    // Add status field (ENUM)
    if (!tableDescription.status) {
      await queryInterface.addColumn('customers', 'status', {
        type: Sequelize.ENUM('active', 'inactive', 'suspended'),
        allowNull: true,
        defaultValue: 'active'
      });
      console.log('Added column: status');
    } else {
      console.log('Column already exists: status');
    }
    
    // Add indexes for commonly queried fields
    try {
      await queryInterface.addIndex('customers', ['status']);
    } catch (error) {
      console.log('Index on status already exists or failed to create:', error.message);
    }
    
    try {
      await queryInterface.addIndex('customers', ['currency']);
    } catch (error) {
      console.log('Index on currency already exists or failed to create:', error.message);
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the added columns
    const fieldsToRemove = ['credit_limit', 'currency', 'status'];
    
    for (const field of fieldsToRemove) {
      try {
        await queryInterface.removeColumn('customers', field);
        console.log(`Removed column: ${field}`);
      } catch (error) {
        console.log(`Failed to remove column ${field}:`, error.message);
      }
    }
  }
};
