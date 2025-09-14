const nodemailer = require('nodemailer');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs').promises;

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'your-email@gmail.com',
    pass: process.env.SMTP_PASS || 'your-app-password'
  }
});

// Verify transporter connection
transporter.verify(function(error, success) {
  if (error) {
    console.log('❌ SMTP connection error:', error);
  } else {
    console.log('✅ SMTP server is ready to send emails');
  }
});

// Generate PDF from HTML template
const generatePDF = async (htmlContent, options = {}) => {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Set content and wait for any dynamic content to load
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    // Generate PDF
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      },
      ...options
    });
    
    return pdf;
  } catch (error) {
    console.error('❌ Error generating PDF:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

// Generate invoice HTML template
const generateInvoiceHTML = (invoice, customer, companyInfo = {}) => {
  const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP'
  }).format(amount);
};

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice ${invoice.invoiceNumber}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          margin: 0;
          padding: 0;
          background-color: #f8fafc;
          color: #1e293b;
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          padding: 40px;
          text-align: center;
          border-radius: 16px 16px 0 0;
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.2);
        }
        .header h1 {
          margin: 0;
          font-size: 2.5rem;
          font-weight: 700;
        }
        .header p {
          margin: 10px 0 0 0;
          opacity: 0.9;
          font-size: 1.1rem;
        }
        .company-info {
          padding: 30px 40px;
          border-bottom: 1px solid #e2e8f0;
          text-align: center;
        }
        .company-name {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 5px;
        }
        .company-address {
          color: #64748b;
          font-size: 0.95rem;
        }
        .invoice-details {
          padding: 30px 40px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          border-bottom: 1px solid #e2e8f0;
        }
        .bill-to h3, .invoice-meta h3 {
          margin: 0 0 15px 0;
          color: #374151;
          font-size: 1.1rem;
        }
        .customer-name {
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 5px;
        }
        .customer-email, .customer-address {
          color: #64748b;
          margin-bottom: 3px;
        }
        .invoice-number, .invoice-date, .due-date {
          margin-bottom: 8px;
          color: #64748b;
        }
        .invoice-number strong, .invoice-date strong, .due-date strong {
          color: #1e293b;
        }
        .line-items {
          padding: 30px 40px;
        }
        .line-items h3 {
          margin: 0 0 20px 0;
          color: #374151;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        th {
          background-color: #f8fafc;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          color: #374151;
          border-bottom: 2px solid #e2e8f0;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #f1f5f9;
        }
        .amount {
          text-align: right;
          font-weight: 600;
        }
        .totals {
          padding: 30px 40px;
          background-color: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .total-row.final {
          font-size: 1.2rem;
          font-weight: 700;
          color: #10b981;
          border-top: 2px solid #e2e8f0;
          padding-top: 15px;
          margin-top: 15px;
        }
        .notes {
          padding: 30px 40px;
          background-color: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .notes h4 {
          margin: 0 0 10px 0;
          color: #374151;
        }
        .footer {
          padding: 30px 40px;
          text-align: center;
          color: #64748b;
          font-size: 0.9rem;
          border-top: 1px solid #e2e8f0;
        }
        .payment-button {
          display: inline-block;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          padding: 15px 30px;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          margin-top: 20px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>INVOICE</h1>
          <p>${companyInfo.name || 'Your Company Name'}</p>
        </div>
        
        <div class="company-info">
          <div class="company-name">${companyInfo.name || 'Your Company Name'}</div>
          <div class="company-address">${companyInfo.address || '123 Business St, City, State 12345'}</div>
        </div>
        
        <div class="invoice-details">
          <div class="bill-to">
            <h3>Bill To:</h3>
            <div class="customer-name">${customer.name}</div>
            <div class="customer-email">${customer.email}</div>
            ${customer.address ? `<div class="customer-address">${customer.address}</div>` : ''}
          </div>
          
          <div class="invoice-meta">
            <h3>Invoice Details:</h3>
            <div class="invoice-number"><strong>Invoice #:</strong> ${invoice.invoiceNumber}</div>
            <div class="invoice-date"><strong>Date:</strong> ${formatDate(invoice.createdAt)}</div>
            <div class="due-date"><strong>Due Date:</strong> ${formatDate(invoice.dueDate)}</div>
            ${customer.paymentTerms ? `<div><strong>Payment Terms:</strong> ${customer.paymentTerms}</div>` : ''}
          </div>
        </div>
        
        <div class="line-items">
          <h3>Line Items</h3>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Rate</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.lineItems.map(item => `
                <tr>
                  <td>${item.description}</td>
                  <td style="text-align: center;">${item.quantity}</td>
                  <td style="text-align: right;">${formatCurrency(item.rate)}</td>
                  <td class="amount">${formatCurrency(item.amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>${formatCurrency(invoice.subtotal)}</span>
          </div>
          <div class="total-row">
            <span>Tax:</span>
            <span>${formatCurrency(invoice.tax)}</span>
          </div>
          <div class="total-row final">
            <span>Total:</span>
            <span>${formatCurrency(invoice.total)}</span>
          </div>
        </div>
        
        ${invoice.notes ? `
          <div class="notes">
            <h4>Notes:</h4>
            <p>${invoice.notes}</p>
          </div>
        ` : ''}
        
        <div class="footer">
          <p>Thank you for your business!</p>
          <p>Please pay this invoice by the due date to avoid any late fees.</p>
          <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/pay/${invoice.id}" class="payment-button">
            Pay Now
          </a>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Send invoice email with PDF attachment
const sendInvoiceEmail = async (invoice, customer, companyProfile = null) => {
  try {
    // Use company profile data if available
    const companyInfo = companyProfile ? {
      name: companyProfile.name,
      address: `${companyProfile.addressLine1}${companyProfile.addressLine2 ? ', ' + companyProfile.addressLine2 : ''}, ${companyProfile.city}, ${companyProfile.state} ${companyProfile.postalCode}`,
      email: companyProfile.email,
      phone: companyProfile.phone,
      website: companyProfile.website
    } : {};
    
    // Generate HTML content
    const htmlContent = generateInvoiceHTML(invoice, customer, companyInfo);
    
    let mailOptions = {};
    
    try {
      // Try to generate PDF
      const pdfBuffer = await generatePDF(htmlContent);
      
      // Prepare email with PDF attachment
      mailOptions = {
        from: `"${companyInfo.name || 'Invo App'}" <${process.env.SMTP_USER || 'noreply@invo.com'}>`,
        to: customer.email,
        subject: `Invoice ${invoice.invoiceNumber} from ${companyInfo.name || 'Your Company'}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #10b981; text-align: center;">Invoice ${invoice.invoiceNumber}</h2>
            <p>Hello ${customer.name},</p>
            <p>Please find attached your invoice for the amount of <strong>$${parseFloat(invoice.total).toFixed(2)}</strong>.</p>
            <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
            <p><strong>Payment Terms:</strong> ${customer.paymentTerms || 'Net 30'}</p>
            ${invoice.notes ? `<p><strong>Notes:</strong> ${invoice.notes}</p>` : ''}
            <p>If you have any questions about this invoice, please don't hesitate to contact us.</p>
            <p>Thank you for your business!</p>
            <p>Best regards,<br>${companyInfo.name || 'The Invo Team'}</p>
          </div>
        `,
        attachments: [
          {
            filename: `Invoice-${invoice.invoiceNumber}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ]
      };
    } catch (pdfError) {
      console.warn('PDF generation failed, sending HTML email instead:', pdfError.message);
      
      // Fallback: Send HTML email with invoice content embedded
      mailOptions = {
        from: `"${companyInfo.name || 'Invo App'}" <${process.env.SMTP_USER || 'noreply@invo.com'}>`,
        to: customer.email,
        subject: `Invoice ${invoice.invoiceNumber} from ${companyInfo.name || 'Your Company'}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #10b981; text-align: center;">Invoice ${invoice.invoiceNumber}</h2>
            <p>Hello ${customer.name},</p>
            <p>Please find your invoice details below for the amount of <strong>$${parseFloat(invoice.total).toFixed(2)}</strong>.</p>
            <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
            <p><strong>Payment Terms:</strong> ${customer.paymentTerms || 'Net 30'}</p>
            ${invoice.notes ? `<p><strong>Notes:</strong> ${invoice.notes}</p>` : ''}
            
            <div style="margin: 20px 0; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
              ${htmlContent}
            </div>
            
            <p>If you have any questions about this invoice, please don't hesitate to contact us.</p>
            <p>Thank you for your business!</p>
            <p>Best regards,<br>${companyInfo.name || 'The Invo Team'}</p>
          </div>
        `
      };
    }

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Invoice email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending invoice email:', error);
    throw error;
  }
};

// Send reminder email
const sendReminderEmail = async (invoice, customer, reminderType, companyInfo = {}) => {
  try {
    const getReminderSubject = () => {
      switch (reminderType) {
        case 'due_soon':
          return `Reminder: Invoice ${invoice.invoiceNumber} due in 3 days`;
        case 'due_today':
          return `Reminder: Invoice ${invoice.invoiceNumber} due today`;
        case 'overdue':
          return `Overdue: Invoice ${invoice.invoiceNumber} payment required`;
        default:
          return `Reminder: Invoice ${invoice.invoiceNumber}`;
      }
    };

    const getReminderMessage = () => {
      switch (reminderType) {
        case 'due_soon':
          return `This is a friendly reminder that your invoice for <strong>$${invoice.total.toFixed(2)}</strong> is due in 3 days on ${new Date(invoice.dueDate).toLocaleDateString()}.`;
        case 'due_today':
          return `This is a reminder that your invoice for <strong>$${invoice.total.toFixed(2)}</strong> is due today.`;
        case 'overdue':
          return `Your invoice for <strong>$${invoice.total.toFixed(2)}</strong> is now overdue. Please arrange payment as soon as possible to avoid any additional fees.`;
        default:
          return `This is a reminder about your invoice for <strong>$${invoice.total.toFixed(2)}</strong>.`;
      }
    };

    const mailOptions = {
      from: `"${companyInfo.name || 'Invo App'}" <${process.env.SMTP_USER || 'noreply@invo.com'}>`,
      to: customer.email,
      subject: getReminderSubject(),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626; text-align: center;">Payment Reminder</h2>
          <p>Hello ${customer.name},</p>
          <p>${getReminderMessage()}</p>
          <p><strong>Invoice Number:</strong> ${invoice.invoiceNumber}</p>
          <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
          <p><strong>Amount Due:</strong> <span style="color: #dc2626; font-weight: bold;">$${invoice.total.toFixed(2)}</span></p>
          <p>Please process your payment as soon as possible. If you have already made the payment, please disregard this reminder.</p>
          <p>If you have any questions or need to discuss payment arrangements, please contact us immediately.</p>
          <p>Thank you for your prompt attention to this matter.</p>
          <p>Best regards,<br>${companyInfo.name || 'The Invo Team'}</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder email sent (${reminderType}):`, info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending reminder email:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken, resetUrl) => {
  try {
    const mailOptions = {
      from: `"Invo App" <${process.env.SMTP_USER || 'noreply@invo.com'}>`,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #10b981; text-align: center;">Password Reset Request</h2>
          <p>Hello,</p>
          <p>You have requested to reset your password for your Invo account.</p>
          <p>Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #666;">${resetUrl}</p>
          <p>This link will expire in 1 hour for security reasons.</p>
          <p>If you didn't request this password reset, please ignore this email.</p>
          <p>Best regards,<br>The Invo Team</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending password reset email:', error);
    return false;
  }
};

// Send email verification
const sendEmailVerification = async (email, verificationToken, verificationUrl) => {
  try {
    const mailOptions = {
      from: `"Invo App" <${process.env.SMTP_USER || 'noreply@invo.com'}>`,
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #10b981; text-align: center;">Verify Your Email</h2>
          <p>Hello,</p>
          <p>Thank you for signing up for Invo! Please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Verify Email
            </a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <p>Best regards,<br>The Invo Team</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Error sending verification email:', error);
    return false;
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendEmailVerification,
  sendInvoiceEmail,
  sendReminderEmail,
  generatePDF,
  generateInvoiceHTML
};
