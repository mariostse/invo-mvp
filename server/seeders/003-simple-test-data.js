'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Simple test data for UX Designer contractor
    console.log('Creating simple test data...');

    // Create a few test customers
    const testCustomers = [
      {
        name: 'TechFlow Innovations',
        email: 'projects@techflow.io',
        address: '123 Innovation Drive, San Francisco, CA 94107',
        created_at: new Date('2023-01-15'),
        updated_at: new Date('2023-01-15')
      },
      {
        name: 'StartupLab Inc.',
        email: 'design@startuplab.com',
        address: '456 Startup Avenue, Austin, TX 78701',
        created_at: new Date('2023-02-20'),
        updated_at: new Date('2023-02-20')
      },
      {
        name: 'DigitalCraft Studios',
        email: 'hello@digitalcraft.design',
        address: '789 Creative Street, Portland, OR 97201',
        created_at: new Date('2023-03-10'),
        updated_at: new Date('2023-03-10')
      }
    ];

    await queryInterface.bulkInsert('customers', testCustomers);

    // Get the inserted customer IDs
    const customers = await queryInterface.sequelize.query(
      'SELECT id, name FROM customers WHERE name IN (?)',
      {
        replacements: [testCustomers.map(c => c.name)],
        type: queryInterface.sequelize.QueryTypes.SELECT
      }
    );

    console.log(`Created ${customers.length} test customers`);
    console.log('✅ Simple test data created successfully!');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('customers', {
      name: {
        [Sequelize.Op.in]: ['TechFlow Innovations', 'StartupLab Inc.', 'DigitalCraft Studios']
      }
    }, {});
  }
};
