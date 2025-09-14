'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    console.log('🚀 Generating realistic 2025 monthly data (January to December)...');

    // Get existing users and customers
    let users = await queryInterface.sequelize.query(
      'SELECT id, email FROM users ORDER BY id',
      { type: Sequelize.QueryTypes.SELECT }
    );
    
    let customers = await queryInterface.sequelize.query(
      'SELECT id, name FROM customers ORDER BY id',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (customers.length === 0) {
      console.log('📋 Creating sample customers for 2025 data...');
      const customerData = [
        { name: 'TechFlow Solutions', email: 'billing@techflow.com', phone: '+1-555-0201', address: '123 Innovation Ave, Tech City, TC 12345', paymentTerms: 30, notes: 'SaaS company - growing rapidly', createdAt: new Date('2024-06-15'), updatedAt: new Date('2024-06-15') },
        { name: 'DesignCraft Studio', email: 'finance@designcraft.com', phone: '+1-555-0202', address: '456 Creative Blvd, Design District, DD 67890', paymentTerms: 15, notes: 'Creative agency - project-based', createdAt: new Date('2024-08-20'), updatedAt: new Date('2024-08-20') },
        { name: 'DataViz Analytics', email: 'accounts@dataviz.com', phone: '+1-555-0203', address: '789 Data Street, Analytics Town, AT 11111', paymentTerms: 45, notes: 'Data analytics firm - enterprise clients', createdAt: new Date('2024-09-10'), updatedAt: new Date('2024-09-10') },
        { name: 'CloudScale Systems', email: 'admin@cloudscale.com', phone: '+1-555-0204', address: '321 Cloud Plaza, Digital City, DC 22222', paymentTerms: 30, notes: 'Cloud infrastructure provider', createdAt: new Date('2024-10-05'), updatedAt: new Date('2024-10-05') },
        { name: 'MobileFirst Apps', email: 'billing@mobilefirst.com', phone: '+1-555-0205', address: '654 Mobile Lane, App City, AC 33333', paymentTerms: 20, notes: 'Mobile app development company', createdAt: new Date('2024-11-12'), updatedAt: new Date('2024-11-12') },
        { name: 'EduTech Innovations', email: 'finance@edutech.com', phone: '+1-555-0206', address: '987 Learning Ave, Education District, ED 44444', paymentTerms: 30, notes: 'Educational technology platform', createdAt: new Date('2024-12-08'), updatedAt: new Date('2024-12-08') },
        { name: 'HealthTech Pro', email: 'accounts@healthtech.com', phone: '+1-555-0207', address: '147 Health Blvd, Medical City, MC 55555', paymentTerms: 60, notes: 'Healthcare technology solutions', createdAt: new Date('2025-01-15'), updatedAt: new Date('2025-01-15') },
        { name: 'FinTech Solutions', email: 'billing@fintech.com', phone: '+1-555-0208', address: '258 Finance Street, Banking District, BD 66666', paymentTerms: 45, notes: 'Financial technology services', createdAt: new Date('2025-02-20'), updatedAt: new Date('2025-02-20') },
        { name: 'GreenTech Energy', email: 'finance@greentech.com', phone: '+1-555-0209', address: '369 Green Ave, Energy Town, ET 77777', paymentTerms: 30, notes: 'Renewable energy technology', createdAt: new Date('2025-03-10'), updatedAt: new Date('2025-03-10') },
        { name: 'RetailTech Hub', email: 'accounts@retailtech.com', phone: '+1-555-0210', address: '741 Retail Blvd, Shopping City, SC 88888', paymentTerms: 25, notes: 'Retail technology platform', createdAt: new Date('2025-04-15'), updatedAt: new Date('2025-04-15') },
        { name: 'LogiTech Supply', email: 'billing@logitech.com', phone: '+1-555-0211', address: '852 Logistics Ave, Supply Chain City, SCC 99999', paymentTerms: 40, notes: 'Logistics and supply chain tech', createdAt: new Date('2025-05-20'), updatedAt: new Date('2025-05-20') },
        { name: 'MediaTech Studios', email: 'finance@mediatech.com', phone: '+1-555-0212', address: '963 Media Blvd, Entertainment District, ED2 10101', paymentTerms: 30, notes: 'Digital media and entertainment', createdAt: new Date('2025-06-25'), updatedAt: new Date('2025-06-25') }
      ];

      await queryInterface.bulkInsert('customers', customerData);
      customers = await queryInterface.sequelize.query(
        'SELECT id, name FROM customers ORDER BY id',
        { type: Sequelize.QueryTypes.SELECT }
      );
      console.log(`✅ Created ${customers.length} customers`);
    }

    console.log(`📋 Using ${customers.length} customers for 2025 invoice generation`);

    // 2025 Business patterns with realistic monthly variations
    const monthlyPatterns = {
      1: { // January - Post-holiday recovery, new year planning
        baseInvoices: 8,
        baseAmount: 3800,
        seasonality: 0.85,
        statusDistribution: { Paid: 0.75, Sent: 0.15, Overdue: 0.08, Draft: 0.02 },
        customerGrowth: 0.10
      },
      2: { // February - Valentine's Day, short month
        baseInvoices: 7,
        baseAmount: 3600,
        seasonality: 0.80,
        statusDistribution: { Paid: 0.70, Sent: 0.20, Overdue: 0.08, Draft: 0.02 },
        customerGrowth: 0.08
      },
      3: { // March - Spring growth, Q1 end
        baseInvoices: 10,
        baseAmount: 4200,
        seasonality: 1.05,
        statusDistribution: { Paid: 0.80, Sent: 0.12, Overdue: 0.06, Draft: 0.02 },
        customerGrowth: 0.15
      },
      4: { // April - Tax season, spring momentum
        baseInvoices: 12,
        baseAmount: 4500,
        seasonality: 1.10,
        statusDistribution: { Paid: 0.75, Sent: 0.18, Overdue: 0.05, Draft: 0.02 },
        customerGrowth: 0.12
      },
      5: { // May - Pre-summer, graduation season
        baseInvoices: 11,
        baseAmount: 4300,
        seasonality: 1.00,
        statusDistribution: { Paid: 0.78, Sent: 0.15, Overdue: 0.05, Draft: 0.02 },
        customerGrowth: 0.10
      },
      6: { // June - Summer start, Q2 end
        baseInvoices: 9,
        baseAmount: 4000,
        seasonality: 0.90,
        statusDistribution: { Paid: 0.72, Sent: 0.20, Overdue: 0.06, Draft: 0.02 },
        customerGrowth: 0.08
      },
      7: { // July - Summer vacation, slower period
        baseInvoices: 7,
        baseAmount: 3500,
        seasonality: 0.75,
        statusDistribution: { Paid: 0.65, Sent: 0.25, Overdue: 0.08, Draft: 0.02 },
        customerGrowth: 0.05
      },
      8: { // August - Back to school, recovery
        baseInvoices: 10,
        baseAmount: 4200,
        seasonality: 0.95,
        statusDistribution: { Paid: 0.78, Sent: 0.15, Overdue: 0.05, Draft: 0.02 },
        customerGrowth: 0.12
      },
      9: { // September - Q3 momentum, fall planning
        baseInvoices: 13,
        baseAmount: 4800,
        seasonality: 1.15,
        statusDistribution: { Paid: 0.82, Sent: 0.12, Overdue: 0.04, Draft: 0.02 },
        customerGrowth: 0.15
      },
      10: { // October - Q4 start, holiday prep
        baseInvoices: 14,
        baseAmount: 5200,
        seasonality: 1.20,
        statusDistribution: { Paid: 0.85, Sent: 0.10, Overdue: 0.03, Draft: 0.02 },
        customerGrowth: 0.18
      },
      11: { // November - Pre-holiday rush
        baseInvoices: 16,
        baseAmount: 5800,
        seasonality: 1.30,
        statusDistribution: { Paid: 0.80, Sent: 0.15, Overdue: 0.03, Draft: 0.02 },
        customerGrowth: 0.20
      },
      12: { // December - Holiday season, year-end
        baseInvoices: 12,
        baseAmount: 4500,
        seasonality: 1.00,
        statusDistribution: { Paid: 0.75, Sent: 0.20, Overdue: 0.03, Draft: 0.02 },
        customerGrowth: 0.12
      }
    };

    // Service types with realistic pricing for 2025
    const serviceTypes = [
      { name: 'AI/ML Integration', baseRate: 120, variability: 0.25, popularity: 0.25, description: 'Artificial intelligence and machine learning solutions' },
      { name: 'Cloud Architecture', baseRate: 110, variability: 0.20, popularity: 0.20, description: 'Scalable cloud infrastructure design' },
      { name: 'Cybersecurity Implementation', baseRate: 130, variability: 0.30, popularity: 0.18, description: 'Security protocols and threat protection' },
      { name: 'Data Analytics Platform', baseRate: 105, variability: 0.25, popularity: 0.22, description: 'Business intelligence and data visualization' },
      { name: 'Mobile App Development', baseRate: 95, variability: 0.28, popularity: 0.20, description: 'iOS and Android application development' },
      { name: 'Web Application Design', baseRate: 90, variability: 0.25, popularity: 0.18, description: 'Modern web application development' },
      { name: 'DevOps Automation', baseRate: 115, variability: 0.20, popularity: 0.15, description: 'CI/CD pipeline and infrastructure automation' },
      { name: 'API Development', baseRate: 100, variability: 0.30, popularity: 0.12, description: 'RESTful API design and implementation' },
      { name: 'Database Optimization', baseRate: 95, variability: 0.25, popularity: 0.10, description: 'Database design and performance tuning' },
      { name: 'UI/UX Design', baseRate: 85, variability: 0.35, popularity: 0.15, description: 'User interface and experience design' }
    ];

    // Industry patterns for 2025
    const industryPatterns = {
      'Technology': { multiplier: 1.3, paymentSpeed: 0.8, seasonality: 1.0 },
      'Healthcare': { multiplier: 1.5, paymentSpeed: 1.6, seasonality: 0.9 },
      'Finance': { multiplier: 1.4, paymentSpeed: 0.7, seasonality: 1.1 },
      'E-commerce': { multiplier: 1.2, paymentSpeed: 0.9, seasonality: 1.2 },
      'Education': { multiplier: 1.1, paymentSpeed: 1.3, seasonality: 0.8 },
      'Manufacturing': { multiplier: 1.2, paymentSpeed: 1.4, seasonality: 1.0 },
      'Media': { multiplier: 1.0, paymentSpeed: 1.0, seasonality: 1.1 },
      'Energy': { multiplier: 1.6, paymentSpeed: 1.2, seasonality: 0.9 }
    };

    const invoices = [];
    const lineItems = [];
    let invoiceId = 300000;
    let lineItemId = 800000;

    // Generate data for each month (January to December 2025)
    for (let month = 1; month <= 12; month++) {
      const monthPattern = monthlyPatterns[month];
      const numInvoices = Math.floor(monthPattern.baseInvoices * monthPattern.seasonality);
      
      console.log(`📅 Generating ${numInvoices} invoices for ${new Date(2025, month - 1).toLocaleString('default', { month: 'long' })} 2025...`);

      for (let i = 0; i < numInvoices; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const invoiceNumber = `INV-2025-${String(month).padStart(2, '0')}-${String(invoiceId).padStart(6, '0')}`;
        
        // Determine invoice date within the month
        const dayInMonth = Math.floor(Math.random() * 28) + 1; // Avoid month-end issues
        const invoiceDate = new Date(2025, month - 1, dayInMonth);
        
        // Determine status based on distribution
        const statusRand = Math.random();
        let status;
        let cumulativeProb = 0;
        for (const [statusType, probability] of Object.entries(monthPattern.statusDistribution)) {
          cumulativeProb += probability;
          if (statusRand <= cumulativeProb) {
            status = statusType;
            break;
          }
        }
        if (!status) status = 'Sent';

        // Calculate amounts with realistic variations
        const baseAmount = monthPattern.baseAmount;
        const amountVariation = (Math.random() - 0.5) * 0.4; // ±20% variation
        const subtotal = Math.round(baseAmount * (1 + amountVariation));
        const taxAmount = Math.round(subtotal * 0.08); // 8% tax
        const total = subtotal + taxAmount;

        // Determine due date based on status and customer payment terms
        const paymentTerms = customer.paymentTerms || 30;
        const dueDate = new Date(invoiceDate);
        dueDate.setDate(dueDate.getDate() + paymentTerms);

        // Add industry and project context
        const industry = Object.keys(industryPatterns)[Math.floor(Math.random() * Object.keys(industryPatterns).length)];
        const projectTypes = [
          'AI-Powered Analytics Platform', 'Cloud Migration Strategy', 'Cybersecurity Assessment',
          'Mobile App Redesign', 'Data Pipeline Optimization', 'API Integration',
          'DevOps Implementation', 'Database Migration', 'UI/UX Overhaul',
          'Machine Learning Model Development', 'Blockchain Integration', 'IoT Solution Design'
        ];
        const projectType = projectTypes[Math.floor(Math.random() * projectTypes.length)];

        invoices.push({
          id: invoiceId,
          user_id: users[0].id, // Use the first user (admin)
          customer_id: customer.id,
          invoice_number: invoiceNumber,
          template_id: Math.random() > 0.7 ? 'classic' : 'modern',
          status: status,
          due_date: dueDate,
          subtotal: subtotal,
          tax: taxAmount,
          total: total,
          notes: `${projectType} for ${customer.name} (${industry} sector). 2025 Q${Math.ceil(month/3)} project. Payment terms: Net ${paymentTerms} days. Includes comprehensive implementation, testing, and documentation.`,
          created_at: invoiceDate,
          updated_at: status === 'Draft' ? invoiceDate : new Date(invoiceDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000)
        });

        // Generate 2-5 line items per invoice
        const numLineItems = Math.floor(Math.random() * 4) + 2;
        let remainingSubtotal = subtotal;

        for (let j = 0; j < numLineItems; j++) {
          // Select service based on popularity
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
          
          if (!service) service = serviceTypes[0];

          const isLastItem = j === numLineItems - 1;
          
          let itemAmount;
          if (isLastItem) {
            itemAmount = remainingSubtotal;
          } else {
            const portion = 0.20 + Math.random() * 0.40; // 20-60% of remaining
            itemAmount = Math.round(remainingSubtotal * portion);
            remainingSubtotal -= itemAmount;
          }

          // Calculate hours and rate
          const rateVariation = (Math.random() - 0.5) * service.variability;
          const actualRate = service.baseRate * (1 + rateVariation);
          const hours = Math.round(itemAmount / actualRate * 4) / 4; // Round to quarter hours

          // Realistic line item descriptions for 2025
          const descriptions = [
            `${service.name} - ${projectType}`,
            `${service.name} Implementation`,
            `${service.name} for ${customer.name}`,
            `${service.name} - Phase ${j + 1}`,
            `${service.name} & Testing`,
            `${service.name} - ${industry} Focus`,
            `${service.name} - Documentation`,
            `${service.name} - Final Deliverables`
          ];

          lineItems.push({
            id: lineItemId++,
            invoice_id: invoiceId,
            description: descriptions[Math.floor(Math.random() * descriptions.length)],
            quantity: Math.max(0.25, hours),
            rate: Math.round(actualRate * 100) / 100,
            amount: itemAmount,
            created_at: invoiceDate,
            updated_at: invoiceDate
          });
        }

        // Note: Payments are handled separately via Stripe Connect
        // For this demo, we're focusing on invoice generation

        invoiceId++;
      }
    }

    console.log('💾 Inserting invoices...');
    
    // Insert invoices in batches of 50
    for (let i = 0; i < invoices.length; i += 50) {
      const batch = invoices.slice(i, i + 50);
      await queryInterface.bulkInsert('invoices', batch);
      if (i % 100 === 0) {
        console.log(`   📄 Inserted ${Math.min(i + 50, invoices.length)} / ${invoices.length} invoices`);
      }
    }

    console.log('💾 Inserting line items...');
    
    // Insert line items in batches of 100
    for (let i = 0; i < lineItems.length; i += 100) {
      const batch = lineItems.slice(i, i + 100);
      await queryInterface.bulkInsert('line_items', batch);
      if (i % 200 === 0) {
        console.log(`   📝 Inserted ${Math.min(i + 100, lineItems.length)} / ${lineItems.length} line items`);
      }
    }

    console.log('💾 Skipping payments (handled via Stripe Connect)...');

    // Generate summary statistics by month
    const monthlyStats = {};
    for (let month = 1; month <= 12; month++) {
      monthlyStats[month] = { invoices: 0, revenue: 0, avgAmount: 0, customers: new Set() };
    }

    invoices.forEach(invoice => {
      const month = invoice.created_at.getMonth() + 1;
      if (monthlyStats[month]) {
        monthlyStats[month].invoices++;
        monthlyStats[month].revenue += parseFloat(invoice.total);
        monthlyStats[month].customers.add(invoice.customer_id);
      }
    });

    // Calculate averages
    Object.keys(monthlyStats).forEach(month => {
      if (monthlyStats[month].invoices > 0) {
        monthlyStats[month].avgAmount = monthlyStats[month].revenue / monthlyStats[month].invoices;
        monthlyStats[month].customers = monthlyStats[month].customers.size;
      }
    });

    console.log('\n🎉 2025 monthly data generated successfully!');
    console.log('📊 Monthly Summary Statistics:');
    
    let totalInvoices = 0, totalRevenue = 0, totalCustomers = 0;
    
    for (let month = 1; month <= 12; month++) {
      const data = monthlyStats[month];
      if (data.invoices > 0) {
        const monthName = new Date(2025, month - 1).toLocaleString('default', { month: 'long' });
        console.log(`   ${monthName}: ${data.invoices} invoices, $${data.revenue.toLocaleString('en-US', {minimumFractionDigits: 2})} revenue, ${data.customers} customers, $${data.avgAmount.toLocaleString('en-US', {minimumFractionDigits: 2})} avg`);
        totalInvoices += data.invoices;
        totalRevenue += data.revenue;
        totalCustomers += data.customers;
      }
    }
    
    console.log(`\n📊 2025 Totals (Jan-Dec):`);
    console.log(`   📄 ${totalInvoices} invoices across 12 months`);
    console.log(`   📝 ${lineItems.length} line items`);
    console.log(`   💰 Total revenue: $${totalRevenue.toLocaleString('en-US', {minimumFractionDigits: 2})}`);
    console.log(`   👥 ${totalCustomers} unique customers`);
    console.log(`   📈 Average invoice: $${(totalRevenue / totalInvoices).toLocaleString('en-US', {minimumFractionDigits: 2})}`);
    console.log(`   🏢 Customer retention: ${((totalCustomers / customers.length) * 100).toFixed(1)}%`);
    
    return Promise.resolve();
  },

  down: async (queryInterface, Sequelize) => {
    console.log('🧹 Removing 2025 monthly data...');
    
    // Remove data in reverse order due to foreign key constraints
    await queryInterface.bulkDelete('line_items', {
      id: { [Sequelize.Op.gte]: 800000 }
    });
    
    await queryInterface.bulkDelete('invoices', {
      id: { [Sequelize.Op.gte]: 300000 }
    });
    
    console.log('✅ 2025 monthly data removed successfully');
    return Promise.resolve();
  }
};
