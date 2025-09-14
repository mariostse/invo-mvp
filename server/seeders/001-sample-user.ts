'use strict';
import bcrypt from 'bcryptjs';

module.exports = {
  up: async (queryInterface: any, Sequelize: any) => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    await queryInterface.bulkInsert('users', [{
      id: 1,
      email: 'admin@invo.com',
      password: hashedPassword,
      first_name: 'Admin',
      last_name: 'User',
      email_verified: true,
      
      // Business Information
      company_name: 'Invo Solutions Inc.',
      phone: '+1-555-0123',
      website: 'https://invo.com',
      tax_number: 'TAX123456789',
      
      // Business Address
      address_line1: '123 Business Street',
      address_line2: 'Suite 100',
      city: 'New York',
      state: 'NY',
      postal_code: '10001',
      country: 'USA',
      
      // Business Settings
      default_currency: 'USD',
      default_payment_terms: 30,
      timezone: 'America/New_York',
      language: 'en',
      
      // Account Settings
      status: 'active',
      role: 'admin',
      last_login_at: new Date(),
      
      created_at: new Date(),
      updated_at: new Date()
    }], {});
  },

  down: async (queryInterface: any, Sequelize: any) => {
    await queryInterface.bulkDelete('users', { email: 'admin@invo.com' }, {});
  }
};
