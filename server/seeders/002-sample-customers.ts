'use strict';

module.exports = {
  up: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.bulkInsert('customers', [
      {
        id: 1,
        user_id: 1,
        
        // Company Information
        company_name: 'TechCorp Solutions',
        contact_person: 'John Smith',
        email: 'john.smith@techcorp.com',
        phone: '+1-555-0101',
        website: 'https://techcorp.com',
        tax_number: 'TC001234567',
        
        // Billing Address
        billing_address_line1: '456 Innovation Drive',
        billing_city: 'San Francisco',
        billing_state: 'CA',
        billing_postal_code: '94105',
        billing_country: 'USA',
        
        // Shipping Address
        shipping_address_line1: '456 Innovation Drive',
        shipping_city: 'San Francisco',
        shipping_state: 'CA',
        shipping_postal_code: '94105',
        shipping_country: 'USA',
        
        // Business Settings
        payment_terms: 30,
        credit_limit: 50000.00,
        currency: 'USD',
        notes: 'Premium technology client, excellent payment history',
        status: 'active',
        
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        user_id: 1,
        
        // Company Information
        company_name: 'Global Marketing Agency',
        contact_person: 'Sarah Johnson',
        email: 'sarah.j@globalmarketing.com',
        phone: '+1-555-0102',
        website: 'https://globalmarketing.com',
        tax_number: 'GM002345678',
        
        // Billing Address
        billing_address_line1: '789 Marketing Boulevard',
        billing_city: 'Los Angeles',
        billing_state: 'CA',
        billing_postal_code: '90210',
        billing_country: 'USA',
        
        // Shipping Address
        shipping_address_line1: '789 Marketing Boulevard',
        shipping_city: 'Los Angeles',
        shipping_state: 'CA',
        shipping_postal_code: '90210',
        shipping_country: 'USA',
        
        // Business Settings
        payment_terms: 15,
        credit_limit: 25000.00,
        currency: 'USD',
        notes: 'Fast-growing marketing agency, prefers quick payment terms',
        status: 'active',
        
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        user_id: 1,
        
        // Company Information
        company_name: 'EcoGreen Industries',
        contact_person: 'Michael Chen',
        email: 'm.chen@ecogreen.com',
        phone: '+1-555-0103',
        website: 'https://ecogreen.com',
        tax_number: 'EG003456789',
        
        // Billing Address
        billing_address_line1: '321 Green Street',
        billing_city: 'Portland',
        billing_state: 'OR',
        billing_postal_code: '97201',
        billing_country: 'USA',
        
        // Shipping Address
        shipping_address_line1: '321 Green Street',
        shipping_city: 'Portland',
        shipping_state: 'OR',
        shipping_postal_code: '97201',
        shipping_country: 'USA',
        
        // Business Settings
        payment_terms: 45,
        credit_limit: 75000.00,
        currency: 'USD',
        notes: 'Environmental consulting firm, larger projects with extended terms',
        status: 'active',
        
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 4,
        user_id: 1,
        
        // Company Information
        company_name: 'Creative Design Studio',
        contact_person: 'Emily Rodriguez',
        email: 'emily@creativedesign.com',
        phone: '+1-555-0104',
        website: 'https://creativedesign.com',
        tax_number: 'CD004567890',
        
        // Billing Address
        billing_address_line1: '654 Design Avenue',
        billing_city: 'Austin',
        billing_state: 'TX',
        billing_postal_code: '73301',
        billing_country: 'USA',
        
        // Shipping Address
        shipping_address_line1: '654 Design Avenue',
        shipping_city: 'Austin',
        shipping_state: 'TX',
        shipping_postal_code: '73301',
        shipping_country: 'USA',
        
        // Business Settings
        payment_terms: 20,
        credit_limit: 15000.00,
        currency: 'USD',
        notes: 'Small design studio, creative projects with moderate budgets',
        status: 'active',
        
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 5,
        user_id: 1,
        
        // Company Information
        company_name: 'Financial Services Ltd.',
        contact_person: 'David Thompson',
        email: 'd.thompson@financialservices.com',
        phone: '+1-555-0105',
        website: 'https://financialservices.com',
        tax_number: 'FS005678901',
        
        // Billing Address
        billing_address_line1: '987 Finance Plaza',
        billing_city: 'Chicago',
        billing_state: 'IL',
        billing_postal_code: '60601',
        billing_country: 'USA',
        
        // Shipping Address
        shipping_address_line1: '987 Finance Plaza',
        shipping_city: 'Chicago',
        shipping_state: 'IL',
        shipping_postal_code: '60601',
        shipping_country: 'USA',
        
        // Business Settings
        payment_terms: 60,
        credit_limit: 100000.00,
        currency: 'USD',
        notes: 'Large financial institution, high-value contracts with extended payment terms',
        status: 'active',
        
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  down: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.bulkDelete('customers', null, {});
  }
};
