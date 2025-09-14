'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    console.log('🚀 Generating simple test data for analytics testing...');

    // Simple customer data
    const customers = [
      { name: 'Test Company A', email: 'test@companya.com', phone: '+1-555-0001', address: '123 Test St, Test City, TC 12345', paymentTerms: 30, notes: 'Test customer for analytics', createdAt: new Date('2023-01-01'), updatedAt: new Date('2023-01-01') },
      { name: 'Test Company B', email: 'test@companyb.com', phone: '+1-555-0002', address: '456 Test Ave, Test Town, TT 67890', paymentTerms: 15, notes: 'Another test customer', createdAt: new Date('2023-02-01'), updatedAt: new Date('2023-02-01') },
      { name: 'Test Company C', email: 'test@companyc.com', phone: '+1-555-0003', address: '789 Test Blvd, Test Village, TV 11111', paymentTerms: 45, notes: 'Third test customer', createdAt: new Date('2023-03-01'), updatedAt: new Date('2023-03-01') }
    ];

    // Insert customers
    await queryInterface.bulkInsert('customers', customers);
    console.log('✅ Created 3 test customers');

    // Get customer IDs
    const insertedCustomers = await queryInterface.sequelize.query(
      'SELECT id FROM customers ORDER BY id DESC LIMIT 3',
      { type: Sequelize.QueryTypes.SELECT }
    );

    const invoices = [];
    const lineItems = [];
    const payments = [];
    let invoiceId = 300000;
    let lineItemId = 700000;
    let paymentId = 400000;

    // Generate invoices for different years with clear patterns
    const years = [2022, 2023, 2024, 2025];
    
    years.forEach(year => {
      // Different patterns for each year
      let baseAmount, invoiceCount;
      
      switch(year) {
        case 2022:
          baseAmount = 2000;
          invoiceCount = 8; // Startup year - fewer invoices
          break;
        case 2023:
          baseAmount = 3000;
          invoiceCount = 15; // Growth year
          break;
        case 2024:
          baseAmount = 4000;
          invoiceCount = 22; // Mature year
          break;
        case 2025:
          baseAmount = 5000;
          invoiceCount = 25; // Established year
          break;
      }

      for (let month = 1; month <= 12; month++) {
        // Skip future months in 2025
        if (year === 2025 && month > new Date().getMonth() + 1) continue;

        // Generate 1-3 invoices per month
        const invoicesThisMonth = Math.floor(Math.random() * 3) + 1;
        
        for (let i = 0; i < invoicesThisMonth; i++) {
          const customer = insertedCustomers[Math.floor(Math.random() * insertedCustomers.length)];
          
          // Create invoice date
          const invoiceDate = new Date(year, month - 1, Math.floor(Math.random() * 28) + 1);
          const dueDate = new Date(invoiceDate);
          dueDate.setDate(dueDate.getDate() + 30);

          // Determine status based on date
          const today = new Date();
          let status;
          if (invoiceDate > today) {
            status = 'Draft';
          } else if (dueDate < today) {
            status = Math.random() > 0.3 ? 'Paid' : 'Overdue';
          } else {
            status = Math.random() > 0.4 ? 'Paid' : 'Sent';
          }

          // Calculate amounts
          const subtotal = Math.round(baseAmount * (0.8 + Math.random() * 0.4));
          const tax = Math.round(subtotal * 0.08 * 100) / 100;
          const total = subtotal + tax;

          const invoiceNumber = `INV-${year}-${String(month).padStart(2, '0')}-${String(invoiceId - 299999).padStart(4, '0')}`;

          invoices.push({
            id: invoiceId,
            customer_id: customer.id,
            invoice_number: invoiceNumber,
            template_id: 'modern',
            status: status,
            due_date: dueDate,
            subtotal: subtotal,
            tax: tax,
            total: total,
            notes: `Test invoice for ${year} - Month ${month}`,
            created_at: invoiceDate,
            updated_at: invoiceDate
          });

          // Create line items
          const numItems = Math.floor(Math.random() * 3) + 1;
          for (let j = 0; j < numItems; j++) {
            const itemAmount = Math.round(subtotal / numItems);
            
            lineItems.push({
              id: lineItemId++,
              invoice_id: invoiceId,
              description: `Test service ${j + 1} for ${year}`,
              quantity: Math.floor(Math.random() * 10) + 1,
              rate: Math.round((itemAmount / (Math.floor(Math.random() * 10) + 1)) * 100) / 100,
              amount: itemAmount,
              created_at: invoiceDate,
              updated_at: invoiceDate
            });
          }

          // Create payment if invoice is paid
          if (status === 'Paid') {
            const paymentDate = new Date(invoiceDate);
            paymentDate.setDate(paymentDate.getDate() + Math.floor(Math.random() * 30) + 1);

            payments.push({
              id: paymentId++,
              invoiceId: invoiceId,
              customerId: customer.id,
              amount: total,
              paymentMethod: 'stripe',
              paymentDate: paymentDate,
              status: 'completed',
              stripePaymentIntentId: `pi_test_${paymentId}`,
              notes: `Test payment for ${invoiceNumber}`,
              createdAt: paymentDate,
              updatedAt: paymentDate
            });
          }

          invoiceId++;
        }
      }
    });

    // Insert data
    console.log('💾 Inserting test invoices...');
    await queryInterface.bulkInsert('invoices', invoices);
    
    console.log('💾 Inserting test line items...');
    await queryInterface.bulkInsert('line_items', lineItems);
    
    console.log('💾 Inserting test payments...');
    await queryInterface.bulkInsert('payments', payments);

    // Summary
    console.log('\n🎉 Simple test data generated successfully!');
    console.log(`📊 Summary:`);
    console.log(`   📄 ${invoices.length} invoices`);
    console.log(`   📝 ${lineItems.length} line items`);
    console.log(`   💰 ${payments.length} payments`);
    console.log(`   👥 ${customers.length} customers`);
    console.log(`   📅 Years covered: ${years.join(', ')}`);
    
    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    console.log('🧹 Removing simple test data...');
    
    await queryInterface.bulkDelete('payments', {
      id: { [Sequelize.Op.gte]: 400000 }
    });
    
    await queryInterface.bulkInsert('line_items', {
      id: { [Sequelize.Op.gte]: 700000 }
    });
    
    await queryInterface.bulkInsert('invoices', {
      id: { [Sequelize.Op.gte]: 300000 }
    });
    
    console.log('✅ Simple test data removed successfully');
    return Promise.resolve();
  }
};
