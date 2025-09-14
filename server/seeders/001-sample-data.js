'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Insert sample customers
    const customers = await queryInterface.bulkInsert('customers', [
      {
        name: 'Acme Corporation',
        email: 'billing@acme.com',
        address: '123 Business St, Suite 100, New York, NY 10001',
        payment_terms: 'Net 30',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        name: 'TechStart Inc',
        email: 'accounts@techstart.com',
        address: '456 Innovation Ave, San Francisco, CA 94102',
        payment_terms: 'Net 15',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        name: 'Global Solutions Ltd',
        email: 'finance@globalsolutions.com',
        address: '789 Enterprise Blvd, London, UK SW1A 1AA',
        payment_terms: 'Net 45',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], { returning: true });

    // Insert sample invoices
    const invoices = await queryInterface.bulkInsert('invoices', [
      {
        customer_id: customers[0].id,
        invoice_number: 'INV-2024-001',
        status: 'Draft',
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        subtotal: 1500.00,
        tax: 150.00,
        total: 1650.00,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        customer_id: customers[1].id,
        invoice_number: 'INV-2024-002',
        status: 'Sent',
        due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        subtotal: 2500.00,
        tax: 250.00,
        total: 2750.00,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        customer_id: customers[2].id,
        invoice_number: 'INV-2024-003',
        status: 'Paid',
        due_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        subtotal: 3200.00,
        tax: 320.00,
        total: 3520.00,
        created_at: new Date(),
        updated_at: new Date()
      }
    ], { returning: true });

    // Insert sample line items
    await queryInterface.bulkInsert('line_items', [
      {
        invoice_id: invoices[0].id,
        description: 'Web Development Services',
        quantity: 40.00,
        rate: 37.50,
        amount: 1500.00,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        invoice_id: invoices[1].id,
        description: 'UI/UX Design',
        quantity: 25.00,
        rate: 100.00,
        amount: 2500.00,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        invoice_id: invoices[2].id,
        description: 'Consulting Services',
        quantity: 32.00,
        rate: 100.00,
        amount: 3200.00,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // Remove data in reverse order due to foreign key constraints
    await queryInterface.bulkDelete('line_items', null, {});
    await queryInterface.bulkDelete('invoices', null, {});
    await queryInterface.bulkDelete('customers', null, {});
  }
};
