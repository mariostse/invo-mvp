'use strict';

const fs = require('fs').promises;
const path = require('path');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Read default email templates
      const invoiceHtml = await fs.readFile(
        path.join(__dirname, '../templates/email/invoice.ejs'),
        'utf8'
      );
      
      const invoiceText = await fs.readFile(
        path.join(__dirname, '../templates/email/invoice.txt'),
        'utf8'
      );

      // Get all users to create default templates for each
      const users = await queryInterface.sequelize.query(
        'SELECT id FROM Users',
        { type: Sequelize.QueryTypes.SELECT }
      );

      const defaultTemplates = [];

      for (const user of users) {
        // Invoice template
        defaultTemplates.push({
          userId: user.id,
          name: 'Professional Invoice',
          type: 'invoice',
          subject: 'Invoice {{invoice.invoiceNumber}} from {{company.name}}',
          htmlBody: invoiceHtml,
          textBody: invoiceText,
          availableVariables: [
            '{{company.name}}', '{{company.email}}', '{{company.phone}}', '{{company.website}}',
            '{{company.addressLine1}}', '{{company.addressLine2}}', '{{company.city}}',
            '{{company.state}}', '{{company.postalCode}}', '{{company.country}}',
            '{{customer.name}}', '{{customer.contactPerson}}', '{{customer.email}}',
            '{{customer.phone}}', '{{customer.addressLine1}}', '{{customer.addressLine2}}',
            '{{customer.city}}', '{{customer.state}}', '{{customer.postalCode}}',
            '{{customer.country}}', '{{invoice.invoiceNumber}}', '{{invoice.issueDate}}',
            '{{invoice.dueDate}}', '{{invoice.totalAmount}}', '{{invoice.currency}}',
            '{{invoice.paymentLink}}', '{{invoice.notes}}', '{{invoice.items}}'
          ],
          isDefault: true,
          isActive: true,
          usageCount: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        // Payment reminder template
        defaultTemplates.push({
          userId: user.id,
          name: 'Payment Reminder',
          type: 'reminder',
          subject: 'Payment Reminder - Invoice {{invoice.invoiceNumber}}',
          htmlBody: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Reminder</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #e74c3c; color: white; padding: 20px; text-align: center; }
    .content { padding: 30px 20px; background: #f9f9f9; }
    .reminder-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e74c3c; }
    .amount { font-size: 24px; font-weight: bold; color: #2c3e50; }
    .footer { text-align: center; color: #666; font-size: 14px; padding: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Reminder</h1>
    </div>
    <div class="content">
      <h2>Hello {{customer.contactPerson}},</h2>
      <p>This is a friendly reminder that invoice {{invoice.invoiceNumber}} for {{formatCurrency(invoice.totalAmount, invoice.currency)}} was due on {{formatDate(invoice.dueDate)}}.</p>
      <div class="reminder-box">
        <h3>Payment Reminder</h3>
        <p><strong>Invoice Number:</strong> {{invoice.invoiceNumber}}</p>
        <p><strong>Amount Due:</strong> <span class="amount">{{formatCurrency(invoice.totalAmount, invoice.currency)}}</span></p>
        <p><strong>Due Date:</strong> {{formatDate(invoice.dueDate)}}</p>
      </div>
      <p>Please process this payment as soon as possible to avoid any late fees or service interruptions.</p>
      <p>Thank you for your prompt attention to this matter.</p>
    </div>
    <div class="footer">
      <p>{{company.name}}<br>{{company.email}}</p>
    </div>
  </div>
</body>
</html>`,
          textBody: `Payment Reminder

Hello {{customer.contactPerson}},

This is a friendly reminder that invoice {{invoice.invoiceNumber}} for {{formatCurrency(invoice.totalAmount, invoice.currency)}} was due on {{formatDate(invoice.dueDate)}}.

PAYMENT REMINDER:
================
Invoice Number: {{invoice.invoiceNumber}}
Amount Due: {{formatCurrency(invoice.totalAmount, invoice.currency)}}
Due Date: {{formatDate(invoice.dueDate)}}

Please process this payment as soon as possible to avoid any late fees or service interruptions.

Thank you for your prompt attention to this matter.

Best regards,
{{company.name}}
{{company.email}}`,
          availableVariables: [
            '{{company.name}}', '{{company.email}}', '{{customer.contactPerson}}',
            '{{invoice.invoiceNumber}}', '{{invoice.totalAmount}}', '{{invoice.currency}}',
            '{{invoice.dueDate}}'
          ],
          isDefault: false,
          isActive: true,
          usageCount: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        // Payment receipt template
        defaultTemplates.push({
          userId: user.id,
          name: 'Payment Receipt',
          type: 'receipt',
          subject: 'Payment Confirmation - Invoice {{invoice.invoiceNumber}}',
          htmlBody: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Confirmation</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #27ae60; color: white; padding: 20px; text-align: center; }
    .content { padding: 30px 20px; background: #f9f9f9; }
    .confirmation-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #27ae60; }
    .amount { font-size: 24px; font-weight: bold; color: #2c3e50; }
    .success { color: #27ae60; font-weight: bold; }
    .footer { text-align: center; color: #666; font-size: 14px; padding: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Payment Confirmation</h1>
    </div>
    <div class="content">
      <h2>Hello {{customer.contactPerson}},</h2>
      <p>Thank you for your payment of {{formatCurrency(invoice.totalAmount, invoice.currency)}} for invoice {{invoice.invoiceNumber}}.</p>
      <div class="confirmation-box">
        <h3>Payment Confirmation</h3>
        <p><strong>Invoice Number:</strong> {{invoice.invoiceNumber}}</p>
        <p><strong>Amount Paid:</strong> <span class="amount">{{formatCurrency(invoice.totalAmount, invoice.currency)}}</span></p>
        <p><strong>Payment Date:</strong> {{formatDate(new Date())}}</p>
        <p class="success"><strong>Status:</strong> Payment Confirmed</p>
      </div>
      <p>Your payment has been received and processed successfully. A receipt has been generated and is available in your account.</p>
      <p>Thank you for your business!</p>
    </div>
    <div class="footer">
      <p>{{company.name}}<br>{{company.email}}</p>
    </div>
  </div>
</body>
</html>`,
          textBody: `Payment Confirmation

Hello {{customer.contactPerson}},

Thank you for your payment of {{formatCurrency(invoice.totalAmount, invoice.currency)}} for invoice {{invoice.invoiceNumber}}.

PAYMENT CONFIRMATION:
====================
Invoice Number: {{invoice.invoiceNumber}}
Amount Paid: {{formatCurrency(invoice.totalAmount, invoice.currency)}}
Payment Date: {{formatDate(new Date())}}
Status: Payment Confirmed

Your payment has been received and processed successfully. A receipt has been generated and is available in your account.

Thank you for your business!

Best regards,
{{company.name}}
{{company.email}}`,
          availableVariables: [
            '{{company.name}}', '{{company.email}}', '{{customer.contactPerson}}',
            '{{invoice.invoiceNumber}}', '{{invoice.totalAmount}}', '{{invoice.currency}}'
          ],
          isDefault: false,
          isActive: true,
          usageCount: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }

      // Insert all default templates
      await queryInterface.bulkInsert('EmailTemplates', defaultTemplates);

      console.log('✅ Default email templates created successfully');
    } catch (error) {
      console.error('❌ Error creating default email templates:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('EmailTemplates', null, {});
  }
};
