'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('invoices', 'user_id', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1, // Default to user ID 1 for existing invoices
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Add index for better performance
    await queryInterface.addIndex('invoices', ['user_id']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('invoices', ['user_id']);
    await queryInterface.removeColumn('invoices', 'user_id');
  }
};
