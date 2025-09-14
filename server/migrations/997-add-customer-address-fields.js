'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if columns exist before adding them
    const tableDescription = await queryInterface.describeTable('customers');
    
    // Add billing address fields
    const billingFields = [
      { name: 'billing_address_line1', type: Sequelize.STRING(255) },
      { name: 'billing_city', type: Sequelize.STRING(100) },
      { name: 'billing_state', type: Sequelize.STRING(50) },
      { name: 'billing_postal_code', type: Sequelize.STRING(20) },
      { name: 'billing_country', type: Sequelize.STRING(50) }
    ];
    
    // Add shipping address fields
    const shippingFields = [
      { name: 'shipping_address_line1', type: Sequelize.STRING(255) },
      { name: 'shipping_city', type: Sequelize.STRING(100) },
      { name: 'shipping_state', type: Sequelize.STRING(50) },
      { name: 'shipping_postal_code', type: Sequelize.STRING(20) },
      { name: 'shipping_country', type: Sequelize.STRING(50) }
    ];
    
    // Add all billing fields
    for (const field of billingFields) {
      if (!tableDescription[field.name]) {
        await queryInterface.addColumn('customers', field.name, {
          type: field.type,
          allowNull: true
        });
        console.log(`Added column: ${field.name}`);
      } else {
        console.log(`Column already exists: ${field.name}`);
      }
    }
    
    // Add all shipping fields
    for (const field of shippingFields) {
      if (!tableDescription[field.name]) {
        await queryInterface.addColumn('customers', field.name, {
          type: field.type,
          allowNull: true
        });
        console.log(`Added column: ${field.name}`);
      } else {
        console.log(`Column already exists: ${field.name}`);
      }
    }
    
    // Add indexes for commonly queried fields
    try {
      await queryInterface.addIndex('customers', ['billing_city']);
    } catch (error) {
      console.log('Index on billing_city already exists or failed to create:', error.message);
    }
    
    try {
      await queryInterface.addIndex('customers', ['shipping_city']);
    } catch (error) {
      console.log('Index on shipping_city already exists or failed to create:', error.message);
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove billing address fields
    const billingFields = [
      'billing_address_line1',
      'billing_city', 
      'billing_state',
      'billing_postal_code',
      'billing_country'
    ];
    
    // Remove shipping address fields
    const shippingFields = [
      'shipping_address_line1',
      'shipping_city',
      'shipping_state', 
      'shipping_postal_code',
      'shipping_country'
    ];
    
    // Remove all fields
    for (const field of [...billingFields, ...shippingFields]) {
      try {
        await queryInterface.removeColumn('customers', field);
        console.log(`Removed column: ${field}`);
      } catch (error) {
        console.log(`Failed to remove column ${field}:`, error.message);
      }
    }
  }
};
