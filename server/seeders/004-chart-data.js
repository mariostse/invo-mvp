'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    console.log('Adding comprehensive chart data...');

    // First, let's add more customers if needed
    const existingCustomers = await queryInterface.sequelize.query(
      'SELECT COUNT(*) as count FROM customers',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (existingCustomers[0].count < 5) {
      await queryInterface.bulkInsert('customers', [
        {
          name: 'TechFlow Innovations',
          email: 'tech@techflow.com',
          address: '123 Innovation Drive, San Francisco, CA',
          created_at: new Date('2023-01-01'),
          updated_at: new Date('2023-01-01')
        },
        {
          name: 'StartupLab Inc.',
          email: 'hello@startuplab.com',
          address: '456 Startup Avenue, Austin, TX',
          created_at: new Date('2023-02-01'),
          updated_at: new Date('2023-02-01')
        },
        {
          name: 'DigitalCraft Studios',
          email: 'projects@digitalcraft.com',
          address: '789 Creative Street, Portland, OR',
          created_at: new Date('2023-03-01'),
          updated_at: new Date('2023-03-01')
        },
        {
          name: 'CloudVision Systems',
          email: 'ux@cloudvision.tech',
          address: '321 Cloud Blvd, Seattle, WA',
          created_at: new Date('2023-04-01'),
          updated_at: new Date('2023-04-01')
        },
        {
          name: 'FinTech Solutions',
          email: 'design@fintech.com',
          address: '654 Finance Plaza, New York, NY',
          created_at: new Date('2023-05-01'),
          updated_at: new Date('2023-05-01')
        }
      ]);
    }

    // Get customer IDs
    const customers = await queryInterface.sequelize.query(
      'SELECT id, name FROM customers ORDER BY id LIMIT 5',
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Generate comprehensive invoice data for 2023 and 2024
    const invoices = [];
    let invoiceId = 100;

    // 2023 Data - Growing business trend
    const months2023 = [
      { month: 1, invoiceCount: 2, baseAmount: 2500 },
      { month: 2, invoiceCount: 3, baseAmount: 2800 },
      { month: 3, invoiceCount: 4, baseAmount: 3200 },
      { month: 4, invoiceCount: 3, baseAmount: 3500 },
      { month: 5, invoiceCount: 5, baseAmount: 3800 },
      { month: 6, invoiceCount: 4, baseAmount: 4200 },
      { month: 7, invoiceCount: 6, baseAmount: 4500 },
      { month: 8, invoiceCount: 5, baseAmount: 4800 },
      { month: 9, invoiceCount: 4, baseAmount: 5200 },
      { month: 10, invoiceCount: 7, baseAmount: 5500 },
      { month: 11, invoiceCount: 6, baseAmount: 5800 },
      { month: 12, invoiceCount: 5, baseAmount: 6200 }
    ];

    // 2024 Data - Continued growth
    const months2024 = [
      { month: 1, invoiceCount: 6, baseAmount: 6500 },
      { month: 2, invoiceCount: 7, baseAmount: 6800 },
      { month: 3, invoiceCount: 5, baseAmount: 7200 },
      { month: 4, invoiceCount: 8, baseAmount: 7500 },
      { month: 5, invoiceCount: 6, baseAmount: 7800 },
      { month: 6, invoiceCount: 7, baseAmount: 8200 },
      { month: 7, invoiceCount: 9, baseAmount: 8500 },
      { month: 8, invoiceCount: 8, baseAmount: 8800 },
      { month: 9, invoiceCount: 6, baseAmount: 9200 },
      { month: 10, invoiceCount: 7, baseAmount: 9500 },
      { month: 11, invoiceCount: 8, baseAmount: 9800 },
      { month: 12, invoiceCount: 5, baseAmount: 10200 }
    ];

    // Generate 2023 invoices
    for (const monthData of months2023) {
      for (let i = 0; i < monthData.invoiceCount; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const variation = (Math.random() - 0.5) * 0.4; // ±20% variation
        const subtotal = Math.round(monthData.baseAmount * (1 + variation));
        const taxAmount = Math.round(subtotal * 0.08); // 8% tax
        const total = subtotal + taxAmount;
        
        const issueDate = new Date(2023, monthData.month - 1, Math.floor(Math.random() * 28) + 1);
        const dueDate = new Date(issueDate);
        dueDate.setDate(dueDate.getDate() + 30);

        invoices.push({
          id: invoiceId++,
          customer_id: customer.id,
          invoice_number: `UX-2023-${String(invoiceId).padStart(3, '0')}`,
          due_date: dueDate,
          subtotal: subtotal,
          tax: taxAmount,
          total: total,
          status: Math.random() > 0.1 ? 'Paid' : (Math.random() > 0.5 ? 'Sent' : 'Overdue'),
          notes: `Professional UX design services for ${customer.name}. Payment terms: Net 30 days.`,
          created_at: issueDate,
          updated_at: issueDate
        });
      }
    }

    // Generate 2024 invoices
    for (const monthData of months2024) {
      for (let i = 0; i < monthData.invoiceCount; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const variation = (Math.random() - 0.5) * 0.4; // ±20% variation
        const subtotal = Math.round(monthData.baseAmount * (1 + variation));
        const taxAmount = Math.round(subtotal * 0.08); // 8% tax
        const total = subtotal + taxAmount;
        
        const issueDate = new Date(2024, monthData.month - 1, Math.floor(Math.random() * 28) + 1);
        const dueDate = new Date(issueDate);
        dueDate.setDate(dueDate.getDate() + 30);

        invoices.push({
          id: invoiceId++,
          customer_id: customer.id,
          invoice_number: `UX-2024-${String(invoiceId).padStart(3, '0')}`,
          due_date: dueDate,
          subtotal: subtotal,
          tax: taxAmount,
          total: total,
          status: Math.random() > 0.1 ? 'Paid' : (Math.random() > 0.5 ? 'Sent' : 'Overdue'),
          notes: `Professional UX design services for ${customer.name}. Payment terms: Net 30 days.`,
          created_at: issueDate,
          updated_at: issueDate
        });
      }
    }

    // Insert all invoices
    await queryInterface.bulkInsert('invoices', invoices);
    
    console.log(`✅ Added ${invoices.length} invoices for comprehensive chart data`);
    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('invoices', {
      invoice_number: {
        [Sequelize.Op.like]: 'UX-202%'
      }
    });
    return Promise.resolve();
  }
};
