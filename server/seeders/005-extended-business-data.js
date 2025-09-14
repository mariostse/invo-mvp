'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    console.log('🚀 Generating extended business data for 2023-2025...');

    // Get existing customers
    const customers = await queryInterface.sequelize.query(
      'SELECT id, name FROM customers ORDER BY id',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (customers.length === 0) {
      console.log('❌ No customers found. Please run customer seeders first.');
      return;
    }

    console.log(`📋 Found ${customers.length} customers for invoice generation`);

    // Invoice generation patterns by year
    const yearPatterns = {
      2023: {
        baseInvoicesPerMonth: 8,
        baseAmount: 3500,
        growthRate: 0.08, // 8% monthly growth
        seasonality: [0.9, 0.95, 1.1, 1.05, 1.15, 1.2, 1.1, 1.0, 1.05, 1.25, 1.3, 1.15], // Seasonal multipliers
        statusDistribution: { Paid: 0.85, Sent: 0.08, Overdue: 0.05, Draft: 0.02 }
      },
      2024: {
        baseInvoicesPerMonth: 12,
        baseAmount: 4200,
        growthRate: 0.06, // 6% monthly growth
        seasonality: [0.85, 0.9, 1.15, 1.1, 1.2, 1.25, 1.15, 1.05, 1.1, 1.3, 1.35, 1.2],
        statusDistribution: { Paid: 0.82, Sent: 0.10, Overdue: 0.06, Draft: 0.02 }
      },
      2025: {
        baseInvoicesPerMonth: 15,
        baseAmount: 5000,
        growthRate: 0.05, // 5% monthly growth (more mature business)
        seasonality: [0.8, 0.85, 1.2, 1.15, 1.25, 1.3, 1.2, 1.1, 1.15, 1.35, 1.4, 1.25],
        statusDistribution: { Paid: 0.75, Sent: 0.15, Overdue: 0.08, Draft: 0.02 }
      }
    };

    // Service types for variety
    const serviceTypes = [
      { name: 'UX/UI Design', baseRate: 85, variability: 0.3 },
      { name: 'User Research', baseRate: 95, variability: 0.25 },
      { name: 'Design System Development', baseRate: 105, variability: 0.4 },
      { name: 'Usability Testing', baseRate: 75, variability: 0.2 },
      { name: 'Wireframing & Prototyping', baseRate: 80, variability: 0.35 },
      { name: 'Design Consultation', baseRate: 120, variability: 0.5 },
      { name: 'Mobile App Design', baseRate: 90, variability: 0.3 },
      { name: 'Web Application Design', baseRate: 88, variability: 0.3 },
      { name: 'Brand Identity Design', baseRate: 110, variability: 0.4 },
      { name: 'Design Workshop Facilitation', baseRate: 150, variability: 0.6 }
    ];

    const invoices = [];
    const lineItems = [];
    const payments = [];
    let invoiceId = 10000; // Start from 10000 to avoid conflicts
    let lineItemId = 50000;
    let paymentId = 20000;

    // Generate data for each year
    for (const [year, pattern] of Object.entries(yearPatterns)) {
      console.log(`📅 Generating data for ${year}...`);
      
      for (let month = 1; month <= 12; month++) {
        // Skip future months in 2025
        const currentDate = new Date();
        if (parseInt(year) === 2025 && month > currentDate.getMonth() + 1) {
          continue;
        }

        // Calculate invoices for this month
        const growthMultiplier = Math.pow(1 + pattern.growthRate, month - 1);
        const seasonalMultiplier = pattern.seasonality[month - 1];
        const invoicesThisMonth = Math.round(
          pattern.baseInvoicesPerMonth * growthMultiplier * seasonalMultiplier * 
          (0.8 + Math.random() * 0.4) // Add some randomness
        );

        for (let i = 0; i < invoicesThisMonth; i++) {
          const customer = customers[Math.floor(Math.random() * customers.length)];
          
          // Generate invoice date
          const invoiceDate = new Date(parseInt(year), month - 1, Math.floor(Math.random() * 28) + 1);
          const dueDate = new Date(invoiceDate);
          dueDate.setDate(dueDate.getDate() + (Math.random() > 0.7 ? 15 : 30)); // Mix of 15 and 30 day terms

          // Determine status based on distribution
          const statusRand = Math.random();
          let status = 'Draft';
          let cumulative = 0;
          for (const [statusType, probability] of Object.entries(pattern.statusDistribution)) {
            cumulative += probability;
            if (statusRand <= cumulative) {
              status = statusType;
              break;
            }
          }

          // Calculate amounts
          const baseAmount = pattern.baseAmount * growthMultiplier * seasonalMultiplier;
          const variation = (Math.random() - 0.5) * 0.6; // ±30% variation
          const subtotal = Math.round(baseAmount * (1 + variation));
          const taxRate = Math.random() > 0.3 ? 0.08 : 0; // 70% chance of tax
          const taxAmount = Math.round(subtotal * taxRate);
          const total = subtotal + taxAmount;

          // Generate invoice number
          const invoiceNumber = `INV-${year}-${String(invoiceId - 9999).padStart(4, '0')}`;

          // Create invoice
          invoices.push({
            id: invoiceId,
            customer_id: customer.id,
            invoice_number: invoiceNumber,
            template_id: 'modern',
            status: status,
            due_date: dueDate,
            subtotal: subtotal,
            tax: taxAmount,
            total: total,
            notes: `Professional design services for ${customer.name}. Payment terms: Net ${dueDate.getTime() - invoiceDate.getTime() > 20 * 24 * 60 * 60 * 1000 ? '30' : '15'} days.`,
            created_at: invoiceDate,
            updated_at: invoiceDate
          });

          // Generate 1-4 line items per invoice
          const numLineItems = Math.floor(Math.random() * 4) + 1;
          let remainingSubtotal = subtotal;

          for (let j = 0; j < numLineItems; j++) {
            const service = serviceTypes[Math.floor(Math.random() * serviceTypes.length)];
            const isLastItem = j === numLineItems - 1;
            
            let itemAmount;
            if (isLastItem) {
              itemAmount = remainingSubtotal; // Use remaining amount for last item
            } else {
              const portion = 0.2 + Math.random() * 0.6; // 20-80% of remaining
              itemAmount = Math.round(remainingSubtotal * portion);
              remainingSubtotal -= itemAmount;
            }

            // Calculate hours and rate
            const baseRate = service.baseRate * (0.8 + Math.random() * 0.4); // Rate variation
            const hours = Math.round(itemAmount / baseRate * 10) / 10; // Round to 1 decimal

            lineItems.push({
              id: lineItemId++,
              invoice_id: invoiceId,
              description: `${service.name} - ${customer.name} Project`,
              quantity: hours,
              rate: Math.round(baseRate * 100) / 100,
              amount: itemAmount,
              created_at: invoiceDate,
              updated_at: invoiceDate
            });
          }

          // Generate payment for paid invoices
          if (status === 'Paid') {
            const paymentDate = new Date(invoiceDate);
            const paymentDelay = Math.floor(Math.random() * 35) + 1; // 1-35 days after invoice
            paymentDate.setDate(paymentDate.getDate() + paymentDelay);

            const paymentMethods = ['stripe', 'manual', 'bank_transfer', 'check'];
            const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

            payments.push({
              id: paymentId++,
              invoiceId: invoiceId,
              customerId: customer.id,
              amount: total,
              paymentMethod: paymentMethod,
              paymentDate: paymentDate,
              status: 'completed',
              stripePaymentIntentId: paymentMethod === 'stripe' ? `pi_${Math.random().toString(36).substr(2, 24)}` : null,
              notes: `Payment received for ${invoiceNumber}`,
              createdAt: paymentDate,
              updatedAt: paymentDate
            });
          }

          invoiceId++;
        }
      }
    }

    // Insert all data in batches to avoid memory issues
    console.log('💾 Inserting invoice data...');
    
    // Insert invoices in batches of 100
    for (let i = 0; i < invoices.length; i += 100) {
      const batch = invoices.slice(i, i + 100);
      await queryInterface.bulkInsert('invoices', batch);
    }

    console.log('💾 Inserting line items...');
    
    // Insert line items in batches of 200
    for (let i = 0; i < lineItems.length; i += 200) {
      const batch = lineItems.slice(i, i + 200);
      await queryInterface.bulkInsert('line_items', batch);
    }

    console.log('💾 Inserting payments...');
    
    // Insert payments in batches of 100
    for (let i = 0; i < payments.length; i += 100) {
      const batch = payments.slice(i, i + 100);
      await queryInterface.bulkInsert('payments', batch);
    }

    // Generate summary statistics
    const stats = {
      2023: { invoices: 0, revenue: 0, payments: 0 },
      2024: { invoices: 0, revenue: 0, payments: 0 },
      2025: { invoices: 0, revenue: 0, payments: 0 }
    };

    invoices.forEach(invoice => {
      const year = invoice.created_at.getFullYear();
      if (stats[year]) {
        stats[year].invoices++;
        stats[year].revenue += invoice.total;
      }
    });

    payments.forEach(payment => {
      const year = payment.created_at.getFullYear();
      if (stats[year]) {
        stats[year].payments++;
      }
    });

    console.log('\n🎉 Extended business data generated successfully!');
    console.log('📊 Summary Statistics:');
    
    for (const [year, data] of Object.entries(stats)) {
      if (data.invoices > 0) {
        console.log(`   ${year}: ${data.invoices} invoices, $${data.revenue.toLocaleString()} revenue, ${data.payments} payments`);
      }
    }
    
    console.log(`\n📄 Total: ${invoices.length} invoices`);
    console.log(`📝 Total: ${lineItems.length} line items`);
    console.log(`💰 Total: ${payments.length} payments`);
    
    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    console.log('🧹 Removing extended business data...');
    
    // Remove data in reverse order due to foreign key constraints
    await queryInterface.bulkDelete('payments', {
      id: { [Sequelize.Op.gte]: 2000 }
    });
    
    await queryInterface.bulkDelete('line_items', {
      id: { [Sequelize.Op.gte]: 5000 }
    });
    
    await queryInterface.bulkDelete('invoices', {
      id: { [Sequelize.Op.gte]: 1000 }
    });
    
    console.log('✅ Extended business data removed successfully');
    return Promise.resolve();
  }
};
