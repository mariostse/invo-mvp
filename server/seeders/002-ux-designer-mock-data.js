'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create realistic tech company clients for a UX Designer contractor
    const clients = [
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
      },
      {
        name: 'CloudVision Systems',
        email: 'ux@cloudvision.tech',
        address: '321 Cloud Nine Blvd, Seattle, WA 98101',
        created_at: new Date('2023-04-05'),
        updated_at: new Date('2023-04-05')
      },
      {
        name: 'FinTech Solutions Co.',
        email: 'design.team@fintech-sol.com',
        address: '654 Finance Plaza, New York, NY 10001',
        created_at: new Date('2023-05-12'),
        updated_at: new Date('2023-05-12')
      },
      {
        name: 'EcoTech Ventures',
        email: 'product@ecotech.green',
        address: '987 Green Technology Park, Boulder, CO 80301',
        created_at: new Date('2023-06-18'),
        updated_at: new Date('2023-06-18')
      },
      {
        name: 'MedTech Innovations',
        email: 'design@medtech-innov.com',
        address: '147 Healthcare Drive, Boston, MA 02101',
        created_at: new Date('2023-07-22'),
        updated_at: new Date('2023-07-22')
      },
      {
        name: 'GameStudio Pro',
        email: 'ui@gamestudio.pro',
        address: '258 Gaming Boulevard, Los Angeles, CA 90210',
        created_at: new Date('2023-08-14'),
        updated_at: new Date('2023-08-14')
      },
      {
        name: 'AI Research Labs',
        email: 'ux.research@airesearch.org',
        address: '369 Neural Network Street, Cambridge, MA 02139',
        created_at: new Date('2023-09-08'),
        updated_at: new Date('2023-09-08')
      },
      {
        name: 'E-Commerce Giants',
        email: 'design.ops@ecommerce-giants.com',
        address: '741 Commerce Center, Miami, FL 33101',
        created_at: new Date('2023-10-16'),
        updated_at: new Date('2023-10-16')
      }
    ];

    await queryInterface.bulkInsert('customers', clients);

    // Get the inserted customer IDs
    const insertedCustomers = await queryInterface.sequelize.query(
      'SELECT id, name FROM customers WHERE name IN (?)',
      {
        replacements: [clients.map(c => c.name)],
        type: queryInterface.sequelize.QueryTypes.SELECT
      }
    );

    // Create realistic UX design invoices with various services
    const invoices = [];
    const lineItems = [];
    const payments = [];

    // Helper function to generate invoice number
    const generateInvoiceNumber = (index) => `UX-${new Date().getFullYear()}-${String(index + 1).padStart(3, '0')}`;

    // UX Design services and rates
    const uxServices = [
      { name: 'User Research & Analysis', rate: 125, description: 'Comprehensive user research including interviews, surveys, and persona development' },
      { name: 'UI/UX Design System', rate: 150, description: 'Complete design system creation with components, typography, and color guidelines' },
      { name: 'Wireframing & Prototyping', rate: 100, description: 'Low and high-fidelity wireframes with interactive prototypes' },
      { name: 'Usability Testing', rate: 140, description: 'User testing sessions with detailed analysis and recommendations' },
      { name: 'Mobile App Design', rate: 160, description: 'Native mobile application design for iOS and Android platforms' },
      { name: 'Web Application Design', rate: 145, description: 'Responsive web application design and user interface development' },
      { name: 'Design Consultation', rate: 120, description: 'Strategic design consultation and design review sessions' },
      { name: 'Information Architecture', rate: 130, description: 'Site mapping, user flows, and information architecture planning' },
      { name: 'Accessibility Audit', rate: 135, description: 'Comprehensive accessibility review and compliance recommendations' },
      { name: 'Design Workshop Facilitation', rate: 180, description: 'Design thinking workshops and stakeholder alignment sessions' }
    ];

    let invoiceId = 1;
    let lineItemId = 1;
    let paymentId = 1;

    // Generate invoices for 2023 and 2024
    for (let year = 2023; year <= 2024; year++) {
      for (let month = 1; month <= 12; month++) {
        // Skip future months
        const currentDate = new Date();
        if (year === 2024 && month > currentDate.getMonth() + 1) break;

        // Generate 2-4 invoices per month
        const invoicesThisMonth = Math.floor(Math.random() * 3) + 2;
        
        for (let i = 0; i < invoicesThisMonth; i++) {
          const customer = insertedCustomers[Math.floor(Math.random() * insertedCustomers.length)];
          const invoiceDate = new Date(year, month - 1, Math.floor(Math.random() * 28) + 1);
          const dueDate = new Date(invoiceDate);
          dueDate.setDate(dueDate.getDate() + 30); // 30 days payment terms

          // Generate 1-3 line items per invoice
          const itemCount = Math.floor(Math.random() * 3) + 1;
          let subtotal = 0;

          const currentInvoiceItems = [];
          
          for (let j = 0; j < itemCount; j++) {
            const service = uxServices[Math.floor(Math.random() * uxServices.length)];
            const hours = (Math.floor(Math.random() * 30) + 10) * 0.5; // 10-25 hours in 0.5 increments
            const amount = hours * service.rate;
            subtotal += amount;

            currentInvoiceItems.push({
              id: lineItemId++,
              invoice_id: invoiceId,
              description: service.name,
              quantity: hours,
              rate: service.rate,
              amount: amount,
              created_at: invoiceDate,
              updated_at: invoiceDate
            });
          }

          const tax = subtotal * 0.08; // 8% tax
          const total = subtotal + tax;

          // Determine invoice status
          let status = 'Sent';
          const rand = Math.random();
          if (invoiceDate < new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)) { // Older than 60 days
            status = rand < 0.85 ? 'Paid' : (rand < 0.95 ? 'Overdue' : 'Sent');
          } else if (invoiceDate < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) { // Older than 30 days
            status = rand < 0.70 ? 'Paid' : (rand < 0.85 ? 'Sent' : 'Overdue');
          } else { // Recent invoices
            status = rand < 0.40 ? 'Paid' : 'Sent';
          }

          invoices.push({
            id: invoiceId,
            customer_id: customer.id,
            invoice_number: generateInvoiceNumber(invoiceId - 1),
            issue_date: invoiceDate,
            due_date: dueDate,
            subtotal: subtotal,
            tax: tax,
            total: total,
            status: status,
            notes: `Professional UX design services for ${customer.name}. Payment terms: Net 30 days.`,
            created_at: invoiceDate,
            updated_at: invoiceDate
          });

          // Add line items for this invoice
          lineItems.push(...currentInvoiceItems);

          // Create payments for paid invoices
          if (status === 'Paid') {
            const paymentDate = new Date(invoiceDate);
            paymentDate.setDate(paymentDate.getDate() + Math.floor(Math.random() * 25) + 5); // Paid 5-30 days after invoice

            const paymentMethods = ['stripe', 'manual', 'bank_transfer', 'check', 'cash'];
            const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

            payments.push({
              id: paymentId++,
              invoice_id: invoiceId,
              customer_id: customer.id,
              amount: total,
              payment_method: paymentMethod,
              payment_date: paymentDate,
              status: 'completed',
              notes: `Payment received for invoice ${generateInvoiceNumber(invoiceId - 1)}`,
              created_at: paymentDate,
              updated_at: paymentDate
            });
          }

          invoiceId++;
        }
      }
    }

    // Insert all data
    await queryInterface.bulkInsert('invoices', invoices);
    await queryInterface.bulkInsert('line_items', lineItems);
    if (payments.length > 0) {
      await queryInterface.bulkInsert('payments', payments);
    }

    console.log(`✅ Mock data created successfully:`);
    console.log(`   📋 ${clients.length} tech company clients`);
    console.log(`   📄 ${invoices.length} UX design invoices`);
    console.log(`   📝 ${lineItems.length} service line items`);
    console.log(`   💰 ${payments.length} payment records`);
  },

  down: async (queryInterface, Sequelize) => {
    // Remove all mock data
    await queryInterface.bulkDelete('payments', null, {});
    await queryInterface.bulkDelete('line_items', null, {});
    await queryInterface.bulkDelete('invoices', null, {});
    await queryInterface.bulkDelete('customers', {
      name: {
        [Sequelize.Op.in]: [
          'TechFlow Innovations',
          'StartupLab Inc.',
          'DigitalCraft Studios',
          'CloudVision Systems',
          'FinTech Solutions Co.',
          'EcoTech Ventures',
          'MedTech Innovations',
          'GameStudio Pro',
          'AI Research Labs',
          'E-Commerce Giants'
        ]
      }
    }, {});
  }
};
