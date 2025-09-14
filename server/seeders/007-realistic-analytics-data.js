'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    console.log('🚀 Generating realistic analytics data for comprehensive testing...');

    // Get existing customers or create new ones
    let customers = await queryInterface.sequelize.query(
      'SELECT id, name FROM customers ORDER BY id',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (customers.length === 0) {
      console.log('📋 Creating sample customers for analytics data...');
      const customerData = [
        { name: 'Acme Corporation', email: 'billing@acme.com', phone: '+1-555-0101', address: '123 Business Ave, Tech City, TC 12345', paymentTerms: 30, notes: 'Enterprise client - reliable payer', createdAt: new Date('2022-01-15'), updatedAt: new Date('2022-01-15') },
        { name: 'StartupXYZ Inc', email: 'finance@startupxyz.com', phone: '+1-555-0102', address: '456 Innovation St, Startup Valley, SV 67890', paymentTerms: 15, notes: 'Fast-growing startup - quick payments', createdAt: new Date('2022-03-20'), updatedAt: new Date('2022-03-20') },
        { name: 'Global Solutions Ltd', email: 'accounts@globalsolutions.com', phone: '+1-555-0103', address: '789 Corporate Blvd, Business District, BD 11111', paymentTerms: 45, notes: 'International client - longer payment terms', createdAt: new Date('2022-06-10'), updatedAt: new Date('2022-06-10') },
        { name: 'Local Business Co', email: 'admin@localbusiness.com', phone: '+1-555-0104', address: '321 Main St, Hometown, HT 22222', paymentTerms: 30, notes: 'Local business - consistent work', createdAt: new Date('2022-08-05'), updatedAt: new Date('2022-08-05') },
        { name: 'Tech Innovations LLC', email: 'billing@techinnovations.com', phone: '+1-555-0105', address: '654 Tech Park, Innovation City, IC 33333', paymentTerms: 20, notes: 'Tech company - modern payment methods', createdAt: new Date('2022-09-12'), updatedAt: new Date('2022-09-12') },
        { name: 'Design Studio Pro', email: 'finance@designstudiopro.com', phone: '+1-555-0106', address: '987 Creative Lane, Arts District, AD 44444', paymentTerms: 30, notes: 'Creative agency - project-based billing', createdAt: new Date('2022-11-08'), updatedAt: new Date('2022-11-08') },
        { name: 'E-commerce Plus', email: 'accounts@ecommerceplus.com', phone: '+1-555-0107', address: '147 Online Plaza, Digital City, DC 55555', paymentTerms: 25, notes: 'E-commerce platform - seasonal variations', createdAt: new Date('2023-01-15'), updatedAt: new Date('2023-01-15') },
        { name: 'Healthcare Systems', email: 'billing@healthcaresystems.com', phone: '+1-555-0108', address: '258 Medical Center Dr, Health City, HC 66666', paymentTerms: 60, notes: 'Healthcare provider - longer payment cycles', createdAt: new Date('2023-02-20'), updatedAt: new Date('2023-02-20') },
        { name: 'Educational Institute', email: 'finance@educationalinstitute.com', phone: '+1-555-0109', address: '369 Learning Ave, Education Town, ET 77777', paymentTerms: 30, notes: 'Educational institution - academic year billing', createdAt: new Date('2023-04-10'), updatedAt: new Date('2023-04-10') },
        { name: 'Manufacturing Corp', email: 'accounts@manufacturingcorp.com', phone: '+1-555-0110', address: '741 Industrial Blvd, Factory City, FC 88888', paymentTerms: 45, notes: 'Manufacturing company - bulk orders', createdAt: new Date('2023-06-15'), updatedAt: new Date('2023-06-15') }
      ];

      await queryInterface.bulkInsert('customers', customerData);
      customers = await queryInterface.sequelize.query(
        'SELECT id, name FROM customers ORDER BY id',
        { type: Sequelize.QueryTypes.SELECT }
      );
      console.log(`✅ Created ${customers.length} customers`);
    }

    console.log(`📋 Using ${customers.length} customers for invoice generation`);

    // Realistic business patterns by year
    const businessPatterns = {
      2022: {
        // Startup phase - lower volume, growing
        baseInvoicesPerMonth: 3,
        baseAmount: 2500,
        growthRate: 0.15, // 15% monthly growth
        seasonality: [0.6, 0.7, 0.9, 1.0, 1.1, 1.2, 1.1, 0.9, 1.0, 1.3, 1.4, 1.2],
        statusDistribution: { Paid: 0.85, Sent: 0.10, Overdue: 0.03, Draft: 0.02 },
        customerGrowth: 0.20 // 20% monthly customer growth
      },
      2023: {
        // Growth phase - medium volume, steady growth
        baseInvoicesPerMonth: 6,
        baseAmount: 3200,
        growthRate: 0.10, // 10% monthly growth
        seasonality: [0.8, 0.85, 1.1, 1.05, 1.15, 1.2, 1.1, 1.0, 1.05, 1.25, 1.3, 1.15],
        statusDistribution: { Paid: 0.80, Sent: 0.12, Overdue: 0.05, Draft: 0.03 },
        customerGrowth: 0.12 // 12% monthly customer growth
      },
      2024: {
        // Mature phase - higher volume, stable growth
        baseInvoicesPerMonth: 10,
        baseAmount: 3800,
        growthRate: 0.06, // 6% monthly growth
        seasonality: [0.85, 0.9, 1.15, 1.1, 1.2, 1.25, 1.15, 1.05, 1.1, 1.3, 1.35, 1.2],
        statusDistribution: { Paid: 0.75, Sent: 0.15, Overdue: 0.07, Draft: 0.03 },
        customerGrowth: 0.08 // 8% monthly customer growth
      },
      2025: {
        // Established phase - high volume, steady state
        baseInvoicesPerMonth: 12,
        baseAmount: 4200,
        growthRate: 0.04, // 4% monthly growth
        seasonality: [0.8, 0.85, 1.2, 1.15, 1.25, 1.3, 1.2, 1.1, 1.15, 1.35, 1.4, 1.25],
        statusDistribution: { Paid: 0.70, Sent: 0.20, Overdue: 0.08, Draft: 0.02 },
        customerGrowth: 0.05 // 5% monthly customer growth
      }
    };

    // Service types with realistic pricing and popularity
    const serviceTypes = [
      { name: 'UX/UI Design', baseRate: 85, variability: 0.25, popularity: 0.30, description: 'Complete user experience and interface design' },
      { name: 'User Research', baseRate: 95, variability: 0.20, popularity: 0.15, description: 'User interviews, surveys, and usability testing' },
      { name: 'Design System Development', baseRate: 105, variability: 0.30, popularity: 0.12, description: 'Comprehensive design system and component library' },
      { name: 'Wireframing & Prototyping', baseRate: 75, variability: 0.35, popularity: 0.20, description: 'Low and high-fidelity wireframes and interactive prototypes' },
      { name: 'Mobile App Design', baseRate: 90, variability: 0.25, popularity: 0.18, description: 'iOS and Android app design and optimization' },
      { name: 'Web Application Design', baseRate: 88, variability: 0.28, popularity: 0.22, description: 'Responsive web app design and development' },
      { name: 'Brand Identity Design', baseRate: 110, variability: 0.40, popularity: 0.10, description: 'Logo design, brand guidelines, and visual identity' },
      { name: 'Design Consultation', baseRate: 120, variability: 0.50, popularity: 0.08, description: 'Strategic design consulting and planning' },
      { name: 'Usability Testing', baseRate: 75, variability: 0.20, popularity: 0.12, description: 'User testing sessions and analysis' },
      { name: 'Information Architecture', baseRate: 95, variability: 0.30, popularity: 0.08, description: 'Site structure and navigation planning' }
    ];

    // Industry-specific patterns
    const industryPatterns = {
      'Technology': { multiplier: 1.2, paymentSpeed: 0.8, seasonality: 1.0 },
      'Healthcare': { multiplier: 1.4, paymentSpeed: 1.5, seasonality: 0.9 },
      'Finance': { multiplier: 1.3, paymentSpeed: 0.7, seasonality: 1.1 },
      'E-commerce': { multiplier: 1.1, paymentSpeed: 0.9, seasonality: 1.3 },
      'Education': { multiplier: 1.0, paymentSpeed: 1.2, seasonality: 0.8 },
      'Manufacturing': { multiplier: 1.1, paymentSpeed: 1.3, seasonality: 1.0 },
      'Creative': { multiplier: 0.9, paymentSpeed: 1.0, seasonality: 1.1 },
      'Non-profit': { multiplier: 0.8, paymentSpeed: 1.4, seasonality: 0.9 }
    };

    const invoices = [];
    const lineItems = [];
    const payments = [];
    let invoiceId = 200000; // Start from higher number to avoid conflicts
    let lineItemId = 600000;
    let paymentId = 300000;

    // Generate data for each year
    for (const [year, pattern] of Object.entries(businessPatterns)) {
      console.log(`📅 Generating data for ${year}...`);
      
      for (let month = 1; month <= 12; month++) {
        // Skip future months in 2025
        const currentDate = new Date();
        if (parseInt(year) === 2025 && month > currentDate.getMonth() + 1) {
          continue;
        }

        // Calculate invoices for this month with realistic variations
        const growthMultiplier = Math.pow(1 + pattern.growthRate, month - 1);
        const seasonalMultiplier = pattern.seasonality[month - 1];
        const baseInvoices = pattern.baseInvoicesPerMonth * growthMultiplier * seasonalMultiplier;
        
        // Add realistic randomness (80-120% of calculated amount)
        const invoicesThisMonth = Math.round(baseInvoices * (0.8 + Math.random() * 0.4));

        for (let i = 0; i < invoicesThisMonth; i++) {
          const customer = customers[Math.floor(Math.random() * customers.length)];
          
          // Generate realistic invoice date (spread throughout the month)
          const invoiceDate = new Date(parseInt(year), month - 1, Math.floor(Math.random() * 28) + 1);
          
          // Realistic payment terms based on customer type
          const paymentTerms = Math.random() > 0.3 ? 30 : (Math.random() > 0.5 ? 15 : 45);
          const dueDate = new Date(invoiceDate);
          dueDate.setDate(dueDate.getDate() + paymentTerms);

          // Determine status based on realistic business patterns
          const statusRand = Math.random();
          let status = 'Draft';
          let cumulative = 0;
          
          // Adjust status based on invoice age and business patterns
          const today = new Date();
          const invoiceAge = Math.floor((today - invoiceDate) / (1000 * 60 * 60 * 24));
          const isOverdue = today > dueDate;
          
          // Realistic status distribution based on invoice age
          let adjustedDistribution = { ...pattern.statusDistribution };
          
          if (invoiceAge < 0) {
            // Future invoices are mostly drafts
            adjustedDistribution = { Draft: 0.9, Sent: 0.1, Paid: 0, Overdue: 0 };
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

          // Calculate amounts with realistic business variations
          const baseAmount = pattern.baseAmount * growthMultiplier * seasonalMultiplier;
          const projectSizeVariation = Math.random();
          let sizeMultiplier = 1;
          
          // Create different project sizes with realistic distribution
          if (projectSizeVariation < 0.05) sizeMultiplier = 0.2; // Very small projects (5%)
          else if (projectSizeVariation < 0.15) sizeMultiplier = 0.5; // Small projects (10%)
          else if (projectSizeVariation < 0.40) sizeMultiplier = 0.8; // Medium-small (25%)
          else if (projectSizeVariation < 0.75) sizeMultiplier = 1.0; // Standard projects (35%)
          else if (projectSizeVariation < 0.90) sizeMultiplier = 1.5; // Large projects (15%)
          else if (projectSizeVariation < 0.97) sizeMultiplier = 2.5; // Very large projects (7%)
          else sizeMultiplier = 4.0; // Enterprise projects (3%)

          const subtotal = Math.round(baseAmount * sizeMultiplier * (0.7 + Math.random() * 0.6));
          const taxRate = Math.random() > 0.2 ? (0.08 + Math.random() * 0.04) : 0; // 80% chance of tax
          const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
          const total = subtotal + taxAmount;

          // Generate realistic invoice number
          const invoiceNumber = `ANALYTICS-${year}-${String(month).padStart(2, '0')}-${String(invoiceId - 199999).padStart(4, '0')}`;

          // Create invoice with realistic business context
          const industry = Object.keys(industryPatterns)[Math.floor(Math.random() * Object.keys(industryPatterns).length)];
          const projectTypes = [
            'Website Redesign', 'Mobile App Development', 'Dashboard Design', 
            'Brand Identity Refresh', 'User Research Study', 'Design System Update',
            'E-commerce Platform', 'Admin Panel Design', 'Mobile App Redesign',
            'Landing Page Design', 'Product Catalog', 'User Onboarding Flow'
          ];
          const projectType = projectTypes[Math.floor(Math.random() * projectTypes.length)];

          invoices.push({
            id: invoiceId,
            customer_id: customer.id,
            invoice_number: invoiceNumber,
            template_id: Math.random() > 0.7 ? 'classic' : 'modern',
            status: status,
            due_date: dueDate,
            subtotal: subtotal,
            tax: taxAmount,
            total: total,
            notes: `${projectType} project for ${customer.name} (${industry} sector). Payment terms: Net ${paymentTerms} days. Project includes comprehensive design deliverables, user testing, and documentation.`,
            created_at: invoiceDate,
            updated_at: status === 'Draft' ? invoiceDate : new Date(invoiceDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000)
          });

          // Generate 1-6 line items per invoice with realistic descriptions
          const numLineItems = Math.floor(Math.random() * 6) + 1;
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

            // Calculate hours and rate with realistic variations
            const rateVariation = (Math.random() - 0.5) * service.variability;
            const actualRate = service.baseRate * (1 + rateVariation);
            const hours = Math.round(itemAmount / actualRate * 4) / 4; // Round to quarter hours

            // Realistic line item descriptions
            const descriptions = [
              `${service.name} - ${projectType}`,
              `${service.name} for ${customer.name}`,
              `${service.name} - Phase ${j + 1}`,
              `${service.name} Implementation`,
              `${service.name} & Documentation`,
              `${service.name} - ${industry} Focus`,
              `${service.name} - User Testing`,
              `${service.name} - Final Deliverables`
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
            
            // Payment timing based on customer behavior and industry
            let paymentDelay;
            const customerBehavior = Math.random();
            const industryPattern = industryPatterns[industry];
            
            if (customerBehavior < 0.25) {
              paymentDelay = Math.floor(Math.random() * 7) + 1; // Quick payers (1-7 days)
            } else if (customerBehavior < 0.55) {
              paymentDelay = Math.floor(Math.random() * 15) + 8; // Average payers (8-22 days)
            } else if (customerBehavior < 0.80) {
              paymentDelay = Math.floor(Math.random() * 20) + 23; // Slow payers (23-42 days)
            } else {
              paymentDelay = Math.floor(Math.random() * 30) + 43; // Very slow payers (43-72 days)
            }
            
            // Apply industry-specific payment speed
            paymentDelay = Math.round(paymentDelay * industryPattern.paymentSpeed);
            paymentDate.setDate(paymentDate.getDate() + paymentDelay);

            // Realistic payment method distribution
            const paymentMethodRand = Math.random();
            let paymentMethod;
            if (paymentMethodRand < 0.65) paymentMethod = 'stripe'; // 65% online payments
            else if (paymentMethodRand < 0.80) paymentMethod = 'bank_transfer'; // 15% bank transfers
            else if (paymentMethodRand < 0.92) paymentMethod = 'manual'; // 12% manual
            else paymentMethod = 'check'; // 8% checks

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
              notes: `Payment received for ${invoiceNumber}${isLatePayment ? ' (Late Payment)' : ''}. Method: ${paymentMethod.replace('_', ' ').toUpperCase()}. ${isLatePayment ? 'Late fee applied.' : 'Payment received on time.'}`,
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
    
    // Insert invoices in batches of 50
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
      2022: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0, customers: 0 },
      2023: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0, customers: 0 },
      2024: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0, customers: 0 },
      2025: { invoices: 0, revenue: 0, payments: 0, avgAmount: 0, customers: 0 }
    };

    const customerYearMap = {};

    invoices.forEach(invoice => {
      const year = invoice.created_at.getFullYear();
      if (stats[year]) {
        stats[year].invoices++;
        stats[year].revenue += parseFloat(invoice.total);
        
        // Track unique customers per year
        if (!customerYearMap[year]) customerYearMap[year] = new Set();
        customerYearMap[year].add(invoice.customer_id);
      }
    });

    payments.forEach(payment => {
      const year = payment.createdAt.getFullYear();
      if (stats[year]) {
        stats[year].payments++;
      }
    });

    // Calculate averages and customer counts
    Object.keys(stats).forEach(year => {
      if (stats[year].invoices > 0) {
        stats[year].avgAmount = stats[year].revenue / stats[year].invoices;
        stats[year].customers = customerYearMap[year] ? customerYearMap[year].size : 0;
      }
    });

    console.log('\n🎉 Realistic analytics data generated successfully!');
    console.log('📊 Detailed Summary Statistics:');
    
    let totalInvoices = 0, totalRevenue = 0, totalPayments = 0, totalCustomers = 0;
    
    for (const [year, data] of Object.entries(stats)) {
      if (data.invoices > 0) {
        console.log(`   ${year}: ${data.invoices} invoices, $${data.revenue.toLocaleString('en-US', {minimumFractionDigits: 2})} revenue, ${data.payments} payments, ${data.customers} customers, $${data.avgAmount.toLocaleString('en-US', {minimumFractionDigits: 2})} avg`);
        totalInvoices += data.invoices;
        totalRevenue += data.revenue;
        totalPayments += data.payments;
        totalCustomers += data.customers;
      }
    }
    
    console.log(`\n📊 Grand Totals:`);
    console.log(`   📄 ${totalInvoices} invoices across ${Object.keys(stats).filter(y => stats[y].invoices > 0).length} years`);
    console.log(`   📝 ${lineItems.length} line items`);
    console.log(`   💰 ${totalPayments} payments totaling $${totalRevenue.toLocaleString('en-US', {minimumFractionDigits: 2})}`);
    console.log(`   👥 ${totalCustomers} unique customers`);
    console.log(`   📈 Average invoice: $${(totalRevenue / totalInvoices).toLocaleString('en-US', {minimumFractionDigits: 2})}`);
    console.log(`   💳 Payment rate: ${((totalPayments / totalInvoices) * 100).toFixed(1)}%`);
    console.log(`   🏢 Customer retention: ${((totalCustomers / customers.length) * 100).toFixed(1)}%`);
    
    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    console.log('🧹 Removing realistic analytics data...');
    
    // Remove data in reverse order due to foreign key constraints
    await queryInterface.bulkDelete('payments', {
      id: { [Sequelize.Op.gte]: 300000 }
    });
    
    await queryInterface.bulkDelete('line_items', {
      id: { [Sequelize.Op.gte]: 600000 }
    });
    
    await queryInterface.bulkDelete('invoices', {
      id: { [Sequelize.Op.gte]: 200000 }
    });
    
    console.log('✅ Realistic analytics data removed successfully');
    return Promise.resolve();
  }
};
