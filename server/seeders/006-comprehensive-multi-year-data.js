'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    console.log('🚀 Generating comprehensive business data for 2022-2025...');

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

    // Enhanced invoice generation patterns by year
    const yearPatterns = {
      2022: {
        baseInvoicesPerMonth: 4,
        baseAmount: 2800,
        growthRate: 0.12, // 12% monthly growth (startup phase)
        seasonality: [0.7, 0.8, 1.0, 0.9, 1.1, 1.2, 1.1, 0.9, 1.0, 1.3, 1.4, 1.2],
        statusDistribution: { Paid: 0.88, Sent: 0.05, Overdue: 0.05, Draft: 0.02 }
      },
      2023: {
        baseInvoicesPerMonth: 8,
        baseAmount: 3500,
        growthRate: 0.08, // 8% monthly growth
        seasonality: [0.9, 0.95, 1.1, 1.05, 1.15, 1.2, 1.1, 1.0, 1.05, 1.25, 1.3, 1.15],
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

    // Enhanced service types with more variety
    const serviceTypes = [
      { name: 'UX/UI Design', baseRate: 85, variability: 0.3, popularity: 0.25 },
      { name: 'User Research', baseRate: 95, variability: 0.25, popularity: 0.15 },
      { name: 'Design System Development', baseRate: 105, variability: 0.4, popularity: 0.12 },
      { name: 'Usability Testing', baseRate: 75, variability: 0.2, popularity: 0.10 },
      { name: 'Wireframing & Prototyping', baseRate: 80, variability: 0.35, popularity: 0.20 },
      { name: 'Design Consultation', baseRate: 120, variability: 0.5, popularity: 0.08 },
      { name: 'Mobile App Design', baseRate: 90, variability: 0.3, popularity: 0.15 },
      { name: 'Web Application Design', baseRate: 88, variability: 0.3, popularity: 0.18 },
      { name: 'Brand Identity Design', baseRate: 110, variability: 0.4, popularity: 0.10 },
      { name: 'Design Workshop Facilitation', baseRate: 150, variability: 0.6, popularity: 0.05 },
      { name: 'Information Architecture', baseRate: 95, variability: 0.3, popularity: 0.08 },
      { name: 'Interaction Design', baseRate: 92, variability: 0.25, popularity: 0.12 },
      { name: 'Visual Design', baseRate: 78, variability: 0.35, popularity: 0.15 },
      { name: 'Frontend Development', baseRate: 85, variability: 0.4, popularity: 0.10 }
    ];

    // Client industry types for more realistic data
    const clientIndustries = [
      'Technology', 'Healthcare', 'Finance', 'E-commerce', 'Education', 
      'Non-profit', 'Manufacturing', 'Real Estate', 'Food & Beverage', 'Entertainment'
    ];

    const invoices = [];
    const lineItems = [];
    const payments = [];
    let invoiceId = 100000; // Start from higher number to avoid conflicts
    let lineItemId = 500000;
    let paymentId = 200000;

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
          
          // Generate invoice date (spread throughout the month)
          const invoiceDate = new Date(parseInt(year), month - 1, Math.floor(Math.random() * 28) + 1);
          
          // More realistic due date logic
          const paymentTerms = Math.random() > 0.3 ? 30 : (Math.random() > 0.5 ? 15 : 45);
          const dueDate = new Date(invoiceDate);
          dueDate.setDate(dueDate.getDate() + paymentTerms);

          // Determine status based on distribution and realistic timing
          const statusRand = Math.random();
          let status = 'Draft';
          let cumulative = 0;
          
          // Adjust status based on age of invoice
          const today = new Date();
          const invoiceAge = Math.floor((today - invoiceDate) / (1000 * 60 * 60 * 24));
          const isOverdue = today > dueDate;
          
          // More realistic status distribution based on invoice age
          let adjustedDistribution = { ...pattern.statusDistribution };
          
          if (invoiceAge < 0) {
            // Future invoices are mostly drafts
            adjustedDistribution = { Draft: 0.8, Sent: 0.2, Paid: 0, Overdue: 0 };
          } else if (invoiceAge < 7) {
            // Recent invoices
            adjustedDistribution.Draft += 0.1;
            adjustedDistribution.Sent += 0.1;
            adjustedDistribution.Paid -= 0.2;
          } else if (isOverdue && status !== 'Paid') {
            // Overdue logic
            adjustedDistribution.Overdue += 0.3;
            adjustedDistribution.Sent -= 0.15;
            adjustedDistribution.Paid -= 0.15;
          }

          for (const [statusType, probability] of Object.entries(adjustedDistribution)) {
            cumulative += probability;
            if (statusRand <= cumulative) {
              status = statusType;
              break;
            }
          }

          // Calculate amounts with more variation
          const baseAmount = pattern.baseAmount * growthMultiplier * seasonalMultiplier;
          const projectSizeVariation = Math.random();
          let sizeMultiplier = 1;
          
          // Create different project sizes
          if (projectSizeVariation < 0.1) sizeMultiplier = 0.3; // Small projects
          else if (projectSizeVariation < 0.3) sizeMultiplier = 0.6; // Medium-small
          else if (projectSizeVariation < 0.7) sizeMultiplier = 1.0; // Standard
          else if (projectSizeVariation < 0.9) sizeMultiplier = 1.8; // Large projects
          else sizeMultiplier = 3.2; // Enterprise projects

          const subtotal = Math.round(baseAmount * sizeMultiplier * (0.7 + Math.random() * 0.6));
          const taxRate = Math.random() > 0.25 ? (0.08 + Math.random() * 0.04) : 0; // 75% chance of tax, varying rates
          const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
          const total = subtotal + taxAmount;

          // Generate realistic invoice number
          const invoiceNumber = `INV-${year}-${String(month).padStart(2, '0')}-${String(invoiceId - 99999).padStart(4, '0')}`;

          // Create invoice with more detailed notes
          const industry = clientIndustries[Math.floor(Math.random() * clientIndustries.length)];
          const projectTypes = ['Website Redesign', 'Mobile App', 'Dashboard Design', 'Brand Identity', 'User Research Study'];
          const projectType = projectTypes[Math.floor(Math.random() * projectTypes.length)];

          invoices.push({
            id: invoiceId,
            customer_id: customer.id,
            invoice_number: invoiceNumber,
            template_id: Math.random() > 0.8 ? 'classic' : 'modern',
            status: status,
            due_date: dueDate,
            subtotal: subtotal,
            tax: taxAmount,
            total: total,
            notes: `${projectType} project for ${customer.name} (${industry} sector). Payment terms: Net ${paymentTerms} days. Project includes comprehensive design deliverables and documentation.`,
            created_at: invoiceDate,
            updated_at: status === 'Draft' ? invoiceDate : new Date(invoiceDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000)
          });

          // Generate 1-5 line items per invoice (more variety)
          const numLineItems = Math.floor(Math.random() * 5) + 1;
          let remainingSubtotal = subtotal;

          for (let j = 0; j < numLineItems; j++) {
            // Weight service selection by popularity
            let service;
            const popularityRand = Math.random();
            let cumulativePopularity = 0;
            
            for (const serviceType of serviceTypes) {
              cumulativePopularity += serviceType.popularity;
              if (popularityRand <= cumulativePopularity) {
                service = serviceType;
                break;
              }
            }
            
            if (!service) service = serviceTypes[0]; // Fallback

            const isLastItem = j === numLineItems - 1;
            
            let itemAmount;
            if (isLastItem) {
              itemAmount = remainingSubtotal; // Use remaining amount for last item
            } else {
              const portion = 0.15 + Math.random() * 0.5; // 15-65% of remaining
              itemAmount = Math.round(remainingSubtotal * portion);
              remainingSubtotal -= itemAmount;
            }

            // Calculate hours and rate with more realistic variations
            const rateVariation = (Math.random() - 0.5) * service.variability;
            const actualRate = service.baseRate * (1 + rateVariation);
            const hours = Math.round(itemAmount / actualRate * 4) / 4; // Round to quarter hours

            // More descriptive line item descriptions
            const descriptions = [
              `${service.name} - ${projectType}`,
              `${service.name} for ${customer.name}`,
              `${service.name} - Phase ${j + 1}`,
              `${service.name} Implementation`,
              `${service.name} & Documentation`
            ];

            lineItems.push({
              id: lineItemId++,
              invoice_id: invoiceId,
              description: descriptions[Math.floor(Math.random() * descriptions.length)],
              quantity: Math.max(0.25, hours), // Minimum 15 minutes
              rate: Math.round(actualRate * 100) / 100,
              amount: itemAmount,
              created_at: invoiceDate,
              updated_at: invoiceDate
            });
          }

          // Generate payment for paid invoices with realistic payment patterns
          if (status === 'Paid') {
            const paymentDate = new Date(invoiceDate);
            
            // Payment timing based on customer behavior
            let paymentDelay;
            const customerBehavior = Math.random();
            if (customerBehavior < 0.3) paymentDelay = Math.floor(Math.random() * 7) + 1; // Quick payers (1-7 days)
            else if (customerBehavior < 0.6) paymentDelay = Math.floor(Math.random() * 15) + 8; // Average payers (8-22 days)
            else paymentDelay = Math.floor(Math.random() * 20) + 23; // Slow payers (23-42 days)
            
            paymentDate.setDate(paymentDate.getDate() + paymentDelay);

            // Realistic payment method distribution
            const paymentMethodRand = Math.random();
            let paymentMethod;
            if (paymentMethodRand < 0.6) paymentMethod = 'stripe'; // 60% online payments
            else if (paymentMethodRand < 0.75) paymentMethod = 'bank_transfer'; // 15% bank transfers
            else if (paymentMethodRand < 0.9) paymentMethod = 'manual'; // 15% manual
            else paymentMethod = 'check'; // 10% checks

            const isLatePayment = paymentDate > dueDate;

            payments.push({
              id: paymentId++,
              invoiceId: invoiceId,
              customerId: customer.id,
              amount: total,
              paymentMethod: paymentMethod,
              paymentDate: paymentDate,
              status: 'completed',
              stripePaymentIntentId: paymentMethod === 'stripe' ? `pi_${Math.random().toString(36).substr(2, 24)}` : null,
              notes: `Payment received for ${invoiceNumber}${isLatePayment ? ' (Late Payment)' : ''}. Method: ${paymentMethod.replace('_', ' ').toUpperCase()}`,
              createdAt: paymentDate,
              updatedAt: paymentDate
            });
          }

          invoiceId++;
        }
      }
    }

    // Insert all data in optimized batches
    console.log('💾 Inserting invoice data...');
    
    // Insert invoices in batches of 50 (smaller for better performance)
    for (let i = 0; i < invoices.length; i += 50) {
      const batch = invoices.slice(i, i + 50);
      await queryInterface.bulkInsert('invoices', batch);
      if (i % 200 === 0) {
        console.log(`   📄 Inserted ${Math.min(i + 50, invoices.length)} / ${invoices.length} invoices`);
      }
    }

    console.log('💾 Inserting line items...');
    
    // Insert line items in batches of 100
    for (let i = 0; i < lineItems.length; i += 100) {
      const batch = lineItems.slice(i, i + 100);
      await queryInterface.bulkInsert('line_items', batch);
      if (i % 500 === 0) {
        console.log(`   📝 Inserted ${Math.min(i + 100, lineItems.length)} / ${lineItems.length} line items`);
      }
    }

    console.log('💾 Inserting payments...');
    
    // Insert payments in batches of 50
    for (let i = 0; i < payments.length; i += 50) {
      const batch = payments.slice(i, i + 50);
      await queryInterface.bulkInsert('payments', batch);
      if (i % 200 === 0) {
        console.log(`   💰 Inserted ${Math.min(i + 50, payments.length)} / ${payments.length} payments`);
      }
    }

    // Generate comprehensive summary statistics
    const stats = {
      2022: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0 },
      2023: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0 },
      2024: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0 },
      2025: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0 }
    };

    invoices.forEach(invoice => {
      const year = invoice.created_at.getFullYear();
      if (stats[year]) {
        stats[year].invoices++;
        stats[year].revenue += parseFloat(invoice.total);
      }
    });

    payments.forEach(payment => {
      const year = payment.createdAt.getFullYear();
      if (stats[year]) {
        stats[year].payments++;
      }
    });

    // Calculate averages
    Object.keys(stats).forEach(year => {
      if (stats[year].invoices > 0) {
        stats[year].avgAmount = stats[year].revenue / stats[year].invoices;
      }
    });

    console.log('\n🎉 Comprehensive multi-year data generated successfully!');
    console.log('📊 Detailed Summary Statistics:');
    
    let totalInvoices = 0, totalRevenue = 0, totalPayments = 0;
    
    for (const [year, data] of Object.entries(stats)) {
      if (data.invoices > 0) {
        console.log(`   ${year}: ${data.invoices} invoices, $${data.revenue.toLocaleString('en-US', {minimumFractionDigits: 2})} revenue, ${data.payments} payments, $${data.avgAmount.toLocaleString('en-US', {minimumFractionDigits: 2})} avg`);
        totalInvoices += data.invoices;
        totalRevenue += data.revenue;
        totalPayments += data.payments;
      }
    }
    
    console.log(`\n📊 Grand Totals:`);
    console.log(`   📄 ${totalInvoices} invoices across ${Object.keys(stats).filter(y => stats[y].invoices > 0).length} years`);
    console.log(`   📝 ${lineItems.length} line items`);
    console.log(`   💰 ${totalPayments} payments totaling $${totalRevenue.toLocaleString('en-US', {minimumFractionDigits: 2})}`);
    console.log(`   📈 Average invoice: $${(totalRevenue / totalInvoices).toLocaleString('en-US', {minimumFractionDigits: 2})}`);
    console.log(`   💳 Payment rate: ${((totalPayments / totalInvoices) * 100).toFixed(1)}%`);
    
    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    console.log('🧹 Removing comprehensive multi-year data...');
    
    // Remove data in reverse order due to foreign key constraints
    await queryInterface.bulkDelete('payments', {
      id: { [Sequelize.Op.gte]: 200000 }
    });
    
    await queryInterface.bulkDelete('line_items', {
      id: { [Sequelize.Op.gte]: 500000 }
    });
    
    await queryInterface.bulkDelete('invoices', {
      id: { [Sequelize.Op.gte]: 100000 }
    });
    
    console.log('✅ Comprehensive multi-year data removed successfully');
    return Promise.resolve();
  }
};
