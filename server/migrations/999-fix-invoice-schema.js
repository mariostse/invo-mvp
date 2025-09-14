'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if columns exist before adding them
    const tableDescription = await queryInterface.describeTable('invoices');
    
    // Add user_id if it doesn't exist
    if (!tableDescription.user_id) {
      await queryInterface.addColumn('invoices', 'user_id', {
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
    
    // Add template_id if it doesn't exist
    if (!tableDescription.template_id) {
      await queryInterface.addColumn('invoices', 'template_id', {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'modern'
      });
    }
    
    // Add notes if it doesn't exist
    if (!tableDescription.notes) {
      await queryInterface.addColumn('invoices', 'notes', {
        type: Sequelize.TEXT,
        allowNull: true
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove columns if they exist
    const tableDescription = await queryInterface.describeTable('invoices');
    
    if (tableDescription.user_id) {
      await queryInterface.removeColumn('invoices', 'user_id');
    }
    
    if (tableDescription.template_id) {
      await queryInterface.removeColumn('invoices', 'template_id');
    }
    
    if (tableDescription.notes) {
      await queryInterface.removeColumn('invoices', 'notes');
    }
  }
};
