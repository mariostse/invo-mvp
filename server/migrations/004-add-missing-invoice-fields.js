'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('invoices', 'template_id', {
      type: Sequelize.STRING(50),
      allowNull: false,
      defaultValue: 'modern'
    });

    await queryInterface.addColumn('invoices', 'notes', {
      type: Sequelize.TEXT,
      allowNull: true
    });

    // Add index for template_id
    await queryInterface.addIndex('invoices', ['template_id'], {
      name: 'invoices_template_id_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('invoices', 'invoices_template_id_idx');
    await queryInterface.removeColumn('invoices', 'template_id');
    await queryInterface.removeColumn('invoices', 'notes');
  }
};
