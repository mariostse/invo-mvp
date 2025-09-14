'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add a default company profile for user ID 1
    await queryInterface.bulkInsert('company_profiles', [{
      user_id: 1,
      name: 'Your Company Name',
      email: 'contact@yourcompany.com',
      phone: '+1 (555) 123-4567',
      website: 'https://yourcompany.com',
      tax_number: 'TAX123456789',
      address_line1: '123 Business Street',
      address_line2: 'Suite 100',
      city: 'Business City',
      state: 'BC',
      postal_code: '12345',
      country: 'United States',
      logo_url: null,
      primary_color: '#3B82F6',
      secondary_color: '#6B7280',
      font_family: 'Inter',
      default_currency: 'USD',
      default_payment_terms: 30,
      invoice_number_format: 'INV-{YYYY}-{NNNN}',
      next_invoice_number: 1,
      created_at: new Date(),
      updated_at: new Date()
    }]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('company_profiles', { user_id: 1 });
  }
};
