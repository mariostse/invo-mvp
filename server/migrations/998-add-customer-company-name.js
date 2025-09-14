'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if columns exist before adding them
    const tableDescription = await queryInterface.describeTable('customers');
    
    // Add company_name if it doesn't exist
    if (!tableDescription.company_name) {
      await queryInterface.addColumn('customers', 'company_name', {
        type: Sequelize.STRING(255),
        allowNull: true
      });
    }
    
    // Add contact_person if it doesn't exist
    if (!tableDescription.contact_person) {
      await queryInterface.addColumn('customers', 'contact_person', {
        type: Sequelize.STRING(255),
        allowNull: true
      });
    }
    
    // Add user_id if it doesn't exist
    if (!tableDescription.user_id) {
      await queryInterface.addColumn('customers', 'user_id', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      });
    }
    
    // Add phone if it doesn't exist
    if (!tableDescription.phone) {
      await queryInterface.addColumn('customers', 'phone', {
        type: Sequelize.STRING(50),
        allowNull: true
      });
    }
    
    // Add website if it doesn't exist
    if (!tableDescription.website) {
      await queryInterface.addColumn('customers', 'website', {
        type: Sequelize.STRING(255),
        allowNull: true
      });
    }
    
    // Add tax_number if it doesn't exist
    if (!tableDescription.tax_number) {
      await queryInterface.addColumn('customers', 'tax_number', {
        type: Sequelize.STRING(100),
        allowNull: true
      });
    }
    
    // Add notes if it doesn't exist
    if (!tableDescription.notes) {
      await queryInterface.addColumn('customers', 'notes', {
        type: Sequelize.TEXT,
        allowNull: true
      });
    }
    
    // Add indexes
    try {
      await queryInterface.addIndex('customers', ['company_name']);
    } catch (error) {
      console.log('Index on company_name already exists or failed to create:', error.message);
    }
    
    try {
      await queryInterface.addIndex('customers', ['user_id']);
    } catch (error) {
      console.log('Index on user_id already exists or failed to create:', error.message);
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the added columns
    await queryInterface.removeColumn('customers', 'company_name');
    await queryInterface.removeColumn('customers', 'contact_person');
    await queryInterface.removeColumn('customers', 'user_id');
    await queryInterface.removeColumn('customers', 'phone');
    await queryInterface.removeColumn('customers', 'website');
    await queryInterface.removeColumn('customers', 'tax_number');
    await queryInterface.removeColumn('customers', 'notes');
  }
};
