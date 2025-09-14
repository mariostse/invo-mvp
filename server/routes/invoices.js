const express = require('express');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const { Invoice, LineItem, Customer, User, CompanyProfile } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/sequelize');
// Email sending removed in favor of client-side Web Share workflow
const PDFDocument = require('pdfkit');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();

// NOTE: Auth temporarily disabled for live preview
// router.use(passport.authenticate('jwt', { session: false }));

// Custom validation for due date
const validateDueDate = (value) => {
  const dueDate = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time to start of day
  
  if (dueDate <= today) {
    throw new Error('Due date must be in the future');
  }
  return true;
};

// POST /api/invoices - Create new invoice
router.post('/', [
  body('customerId').isInt().withMessage('Customer ID must be a valid integer'),
  body('templateId').isString().notEmpty().withMessage('Template ID is required'),
  body('dueDate').custom(validateDueDate).withMessage('Due date must be in the future'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('lineItems').isArray({ min: 1 }).withMessage('At least one line item is required'),
  body('lineItems.*.description').isString().notEmpty().withMessage('Line item description is required'),
  body('lineItems.*.quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be greater than 0'),
  body('lineItems.*.rate').isFloat({ min: 0 }).withMessage('Rate must be non-negative'),
  body('lineItems.*.tax').isBoolean().withMessage('Tax must be a boolean'),
  body('subtotal').isFloat({ min: 0 }).withMessage('Subtotal must be non-negative'),
  body('tax').isFloat({ min: 0 }).withMessage('Tax amount must be non-negative'),
  body('total').isFloat({ min: 0 }).withMessage('Total must be non-negative')
], async (req, res) => {
  // Start database transaction
  const transaction = await sequelize.transaction();
  
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      customerId,
      templateId,
      dueDate,
      notes,
      lineItems,
      subtotal,
      tax,
      total
    } = req.body;

    // For now, use a default userId (1) since auth is disabled
    // In production, this would come from the authenticated user
    const userId = 1;

    // Verify customer exists
    const customer = await Customer.findByPk(customerId, { transaction });
    if (!customer) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Generate unique invoice number
    const generateInvoiceNumber = async () => {
      const year = new Date().getFullYear();
      const lastInvoice = await Invoice.findOne({
        where: {
          invoiceNumber: {
            [Op.like]: `INV-${year}-%`
          }
        },
        order: [['createdAt', 'DESC']],
        transaction
      });
      
      let nextNumber = 1;
      if (lastInvoice) {
        const lastNumber = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
        nextNumber = lastNumber + 1;
      }
      
      return `INV-${year}-${nextNumber.toString().padStart(4, '0')}`;
    };

    const invoiceNumber = await generateInvoiceNumber();

    // Create invoice
    const invoice = await Invoice.create({
      userId,
      customerId,
      templateId,
      invoiceNumber,
      status: 'Draft',
      dueDate,
      notes: notes || null,
      subtotal,
      tax,
      total
    }, { transaction });

    // Create line items
    const lineItemPromises = lineItems.map(item => 
      LineItem.create({
        invoiceId: invoice.id,
        description: item.description,
        quantity: item.quantity,
        rate: item.rate,
        amount: item.amount,
        tax: 0 // Tax amount per line item (individual tax calculation not implemented yet)
      }, { transaction })
    );

    await Promise.all(lineItemPromises);

    // Commit transaction
    await transaction.commit();

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: {
        invoice: {
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          status: invoice.status,
          userId: invoice.userId,
          customerId: invoice.customerId,
          templateId: invoice.templateId,
          dueDate: invoice.dueDate,
          notes: invoice.notes,
          subtotal: invoice.subtotal,
          tax: invoice.tax,
          total: invoice.total,
          createdAt: invoice.createdAt,
          updatedAt: invoice.updatedAt
        }
      }
    });
  } catch (error) {
    // Rollback transaction on error
    await transaction.rollback();
    console.error('Error creating invoice:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create invoice',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// POST /api/invoices/:id/send - Removed (use client-side sharing instead)
router.post('/:id/send', async (_req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Email sending has been removed. Use GET /api/invoices/:id/pdf and share via the client.'
  });
});

// Helper to generate a styled PDF matching the invoice preview
async function generateInvoicePDFBuffer(invoice, companyProfile = null) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width - 80; // Account for margins
    const margin = 40;
    
    // Debug: Log page dimensions to ensure we're not exceeding boundaries
    console.log('Page dimensions:', {
      pageWidth: doc.page.width,
      pageHeight: doc.page.height,
      availableWidth: pageWidth,
      margin: margin
    });

    // Professional Header - Clean and Modern
    let yPos = margin;

                // Company Info (Top Left) - Aligned with invoice details box
                const companyName = companyProfile?.name || 'Your Company Name';
                const companyAddress1 = companyProfile?.addressLine1 || '123 Business St';
                const companyAddress2 = companyProfile?.addressLine2;
                const companyCity = companyProfile?.city || 'City';
                const companyState = companyProfile?.state || 'State';
                const companyZip = companyProfile?.postalCode || '12345';
                const companyEmail = companyProfile?.email || 'info@company.com';
                const companyPhone = companyProfile?.phone || '+1 (555) 123-4567';

                // Gradient Header Box - matches preview
                const headerX = margin;
                const headerY = yPos;
                const headerW = pageWidth;
                const headerH = 120;
                const headerGradient = doc.linearGradient(headerX, headerY, headerX + headerW, headerY);
                headerGradient.stop(0, '#10b981').stop(1, '#059669');
                doc.roundedRect(headerX, headerY, headerW, headerH, 16).fill(headerGradient);

                // Left content inside header
                const paddingX = 20;
                const headerLeftX = headerX + paddingX;
                const logoSize = 60; // Slightly larger logo for better presence
                
                // Center logo vertically in header (headerH = 120)
                const logoCenterY = headerY + (headerH - logoSize) / 2;
                
                // Add company logo if available, otherwise use initials
                if (companyProfile?.logoUrl) {
                  try {
                    const path = require('path');
                    const logoPath = path.join(__dirname, '..', companyProfile.logoUrl);
                    
                    // Check if logo file exists synchronously
                    const fsSync = require('fs');
                    if (fsSync.existsSync(logoPath)) {
                      // Add logo with rounded square mask
                      doc.save();
                      doc.roundedRect(headerLeftX, logoCenterY, logoSize, logoSize, 8).clip(); // 8px corner radius
                      doc.image(logoPath, headerLeftX, logoCenterY, {
                        fit: [logoSize, logoSize],
                        align: 'center',
                        valign: 'center'
                      });
                      doc.restore();
                    } else {
                      // Fallback to initials if logo file doesn't exist
                      const initials = companyName.split(/\s+/).map(w => w.charAt(0)).join('').slice(0, 2).toUpperCase();
                      doc.save();
                      doc.fillOpacity(0.15).fill('#ffffff');
                      doc.roundedRect(headerLeftX, logoCenterY, logoSize, logoSize, 8).fill(); // Rounded square background
                      doc.restore();
                      // Center text in the rounded square
                      const textX = headerLeftX + logoSize/2;
                      const textY = logoCenterY + logoSize/2 - 8; // Adjust for font baseline
                      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(18).text(initials, textX - 12, textY, { 
                        align: 'center',
                        width: 24
                      });
                    }
                  } catch (error) {
                    console.warn('Could not load company logo in header:', error);
                    // Fallback to initials
                    const initials = companyName.split(/\s+/).map(w => w.charAt(0)).join('').slice(0, 2).toUpperCase();
                    doc.save();
                    doc.fillOpacity(0.15).fill('#ffffff');
                    doc.roundedRect(headerLeftX, logoCenterY, logoSize, logoSize, 8).fill(); // Rounded square background
                    doc.restore();
                    // Center text in the rounded square
                    const textX = headerLeftX + logoSize/2;
                    const textY = logoCenterY + logoSize/2 - 8; // Adjust for font baseline
                    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(18).text(initials, textX - 12, textY, { 
                      align: 'center',
                      width: 24
                    });
                  }
                } else {
                  // Use initials as fallback
                  const initials = companyName.split(/\s+/).map(w => w.charAt(0)).join('').slice(0, 2).toUpperCase();
                  doc.save();
                  doc.fillOpacity(0.15).fill('#ffffff');
                  doc.roundedRect(headerLeftX, logoCenterY, logoSize, logoSize, 8).fill(); // Rounded square background
                  doc.restore();
                  // Center text in the rounded square
                  const textX = headerLeftX + logoSize/2;
                  const textY = logoCenterY + logoSize/2 - 8; // Adjust for font baseline
                  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(18).text(initials, textX - 12, textY, { 
                    align: 'center',
                    width: 24
                  });
                }

                // Company name and details - aligned with INVOICE title
                const companyTextX = headerLeftX + logoSize + 20; // 20px gap after logo
                const companyTextStartY = headerY + 18; // Align with INVOICE title position
                
                // Company name
                doc.font('Helvetica-Bold').fontSize(22).fillColor('#ffffff').text(companyName, companyTextX, companyTextStartY);
                
                // Company details with better spacing to align with invoice details
                let companyDetailsY = companyTextStartY + 45; // Start company details at same level as invoice details
                doc.font('Helvetica').fontSize(10).fillColor('#ffffff');
                
                doc.text(companyAddress1, companyTextX, companyDetailsY);
                companyDetailsY += 12;
                
                if (companyAddress2) {
                  doc.text(companyAddress2, companyTextX, companyDetailsY);
                  companyDetailsY += 12;
                }
                
                doc.text(`${companyCity}, ${companyState} ${companyZip}`, companyTextX, companyDetailsY);
                companyDetailsY += 12;
                
                doc.text(`${companyPhone} • ${companyEmail}`, companyTextX, companyDetailsY);

                                // Right side: INVOICE title and details
                const rightStart = margin + pageWidth - 220;
                const rightTopY = headerY + 18; // Same top padding as before
                doc.font('Helvetica-Bold').fontSize(32).fillColor('#ffffff').text('INVOICE', rightStart, rightTopY, { align: 'right', width: 200 });
                
                // Invoice details inside the green header
                let headerDetailsY = rightTopY + 45;
                doc.fontSize(10).font('Helvetica').fillColor('#ffffff');
                
                // Invoice number
                doc.text('Invoice #:', rightStart, headerDetailsY, { align: 'right', width: 90 });
                doc.font('Helvetica-Bold').text(invoice.invoiceNumber || 'INV-001', rightStart + 95, headerDetailsY, { align: 'right', width: 105 });
                headerDetailsY += 12;

                // Date
                doc.font('Helvetica').text('Date:', rightStart, headerDetailsY, { align: 'right', width: 90 });
                doc.font('Helvetica-Bold').text(new Date(invoice.createdAt).toLocaleDateString(), rightStart + 95, headerDetailsY, { align: 'right', width: 105 });
                headerDetailsY += 12;

                // Due Date
                doc.font('Helvetica').text('Due Date:', rightStart, headerDetailsY, { align: 'right', width: 90 });
                doc.font('Helvetica-Bold').text(new Date(invoice.dueDate).toLocaleDateString(), rightStart + 95, headerDetailsY, { align: 'right', width: 105 });
                headerDetailsY += 12;

                // Status
                if (invoice.status) {
                  doc.font('Helvetica').text('Status:', rightStart, headerDetailsY, { align: 'right', width: 90 });
                  // Use lighter colors for status in header
                  const statusColor = invoice.status === 'Paid' ? '#a7f3d0' : '#fca5a5'; // Light green or light red
                  doc.font('Helvetica-Bold').fillColor(statusColor).text(invoice.status, rightStart + 95, headerDetailsY, { align: 'right', width: 105 });
                }
 
                                  // Position company details to align properly with the invoice section
                // Move to next section after header with more space to center the box
                yPos = headerY + headerH + 50; // Increased spacing to center the box better
    
    // Bill To Section (Left) and Ship To Section (Right) - Professional Layout with proper spacing
    // Use full page width to match table and header
    const totalContentWidth = pageWidth; // Full width to match table and header
    const sectionStartX = margin; // Start at margin like the header and table
    const columnWidth = (totalContentWidth / 2) - 40; // Each column gets half minus gap
    const leftCol = sectionStartX + 20; // Add some padding from edge
    const rightCol = sectionStartX + columnWidth + 40; // 40px gap between columns
    
    // Calculate estimated box dimensions and draw background first
    const contentStartY = yPos;
    const estimatedBoxHeight = 110; // Estimated height that should contain most content
    const infoBoxTop = contentStartY - 15;
    
    // Draw background box first (will be behind content)
    doc.save();
    doc.fillOpacity(0.75);
    doc.roundedRect(margin, infoBoxTop, pageWidth, estimatedBoxHeight, 10).fill('#ffffff');
    doc.restore();
    
    // Bill To
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#374151').text('BILL TO', leftCol, yPos);
    let billToY = yPos + 20;
    
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827').text(invoice.customer?.name || 'Customer Name', leftCol, billToY);
    billToY += 15;
    
    if (invoice.customer?.email) {
      doc.fontSize(10).font('Helvetica').fillColor('#6b7280').text(invoice.customer.email, leftCol, billToY);
      billToY += 12;
    }
    
    // Format address into 2 lines maximum, removing duplicates and preventing overlap
    if (invoice.customer?.address) {
      const address = invoice.customer.address;
      
      // Parse and clean the address - remove duplicates and format into 2 lines
      const addressLines = address.split(/[,\n]/).map(line => line.trim()).filter(line => line.length > 0);
      const uniqueLines = [...new Set(addressLines)]; // Remove duplicates
      
      // Combine into exactly 2 lines to prevent overlap
      if (uniqueLines.length > 0) {
        // First line: street address (first component)
        const line1 = uniqueLines[0];
        doc.fontSize(10).font('Helvetica').fillColor('#6b7280').text(line1, leftCol, billToY, { width: columnWidth });
        billToY += 14; // Increased spacing to prevent overlap
        
        // Second line: combine all remaining address components
        if (uniqueLines.length > 1) {
          const line2 = uniqueLines.slice(1).join(', ');
          doc.fontSize(10).font('Helvetica').fillColor('#6b7280').text(line2, leftCol, billToY, { width: columnWidth });
          billToY += 14; // Consistent spacing
        }
      }
    }
    
    // Payment Terms (Right side) - better aligned
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#374151').text('PAYMENT INFO', rightCol, contentStartY);
    let paymentY = contentStartY + 20;
    
    doc.fontSize(10).font('Helvetica').fillColor('#6b7280');
    doc.text('Payment is due within 30 days', rightCol, paymentY, { width: columnWidth });
    paymentY += 12;
    doc.text('Late payments may incur fees', rightCol, paymentY, { width: columnWidth });
    
    // Calculate actual content height and adjust box if needed
    const contentEndY = Math.max(billToY, paymentY);
    const actualBoxHeight = Math.max(estimatedBoxHeight, (contentEndY - contentStartY) + 25);
    
    // Draw border box that matches the content size
    doc.save();
    doc.opacity(0.25).strokeColor('#10b981').lineWidth(1);
    doc.roundedRect(margin, infoBoxTop, pageWidth, actualBoxHeight, 10).stroke();
    doc.restore();
    
    yPos = Math.max(billToY, paymentY) + 50; // Increased space to center the box between header and table

    // Professional Table Design with proper alignment
    const tableTop = yPos;
    
    // Table column setup with precise alignment (ensuring everything fits on page)
    const tableWidth = pageWidth;
    
    // Calculate positions to ensure everything fits within pageWidth
    const descCol = margin + 15;
    const descWidth = 200; // Reduced for safety
    
    const qtyCol = descCol + descWidth + 20; // 20px gap
    const qtyWidth = 40;
    
    const rateCol = qtyCol + qtyWidth + 20; // 20px gap  
    const rateWidth = 60;
    
    const amountCol = rateCol + rateWidth + 20; // 20px gap
    const amountWidth = 70;
    
    // Verify we're not exceeding page width
    const totalTableWidth = amountCol + amountWidth - margin;
    if (totalTableWidth > pageWidth) {
      console.log('Warning: Table width exceeds page width:', { totalTableWidth, pageWidth });
    }
    
    // Modern table header with professional styling
    const tableHeaderGradient = doc.linearGradient(margin, tableTop, margin + tableWidth, tableTop);
    tableHeaderGradient.stop(0, '#10b981').stop(1, '#059669');
    doc.roundedRect(margin, tableTop, tableWidth, 35, 10).fill(tableHeaderGradient);
    
    // Table headers in white text with proper alignment
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#ffffff');
    doc.text('DESCRIPTION', descCol, tableTop + 12);
    doc.text('QTY', qtyCol, tableTop + 12, { align: 'center', width: qtyWidth });
    doc.text('RATE', rateCol, tableTop + 12, { align: 'right', width: rateWidth });
    doc.text('AMOUNT', amountCol, tableTop + 12, { align: 'right', width: amountWidth });
    
    yPos = tableTop + 45;

    // Line Items with precise alignment
    doc.fillColor('#111827');
    (invoice.lineItems || []).forEach((item, index) => {
      const qty = Number(item.quantity || 0);
      const rate = Number(item.rate || 0);
      const amount = Number(item.amount || qty * rate);
      
      // Only add new page if absolutely no space left (ultra conservative)
      if (yPos > doc.page.height - 80) {
        doc.addPage();
        yPos = margin + 50;
      }
      
      // Subtle alternating row background
      if (index % 2 === 1) {
        doc.rect(margin, yPos - 8, tableWidth, 32).fillAndStroke('#f0fdf4', '#f0fdf4');
      }
      
      // Reset text color and add item details with precise alignment
      doc.fillColor('#111827').font('Helvetica').fontSize(10);
      doc.text(item.description || `Service ${index + 1}`, descCol, yPos, { width: descWidth });
      doc.text(qty.toString(), qtyCol, yPos, { align: 'center', width: qtyWidth });
      doc.text(`$${rate.toFixed(2)}`, rateCol, yPos, { align: 'right', width: rateWidth });
      doc.font('Helvetica-Bold').text(`$${amount.toFixed(2)}`, amountCol, yPos, { align: 'right', width: amountWidth });
      doc.font('Helvetica');
      
      yPos += 32;
    });

    // Rounded table outline
    const tableHeight = yPos - tableTop;
    doc.save();
    doc.strokeColor('#e5e7eb').lineWidth(1);
    doc.roundedRect(margin, tableTop, tableWidth, tableHeight, 10).stroke();
    doc.restore();
    
    yPos += 25;
    
    // Check if we need a new page for totals section - improved calculation
    const footerHeight = 80; // Footer space needed
    const totalsBoxHeight = 135; // Reduced height to fit better and avoid footer overlap
    const requiredSpace = totalsBoxHeight + 40; // Totals height + padding
    
    if (yPos + requiredSpace > doc.page.height - footerHeight) {
      doc.addPage();
      yPos = margin + 50;
    }
    
    // Professional Totals Section - aligned with amount column
    const totalsStartX = amountCol - 60;
    const totalsLabelX = totalsStartX;
    const totalsValueX = amountCol;
    
    // Totals background box with glassmorphism and green accent - reduced height
    const totalsBoxTop = yPos - 10;
    doc.save();
    doc.fillOpacity(0.75);
    doc.roundedRect(totalsStartX - 10, totalsBoxTop, 150, totalsBoxHeight, 10).fill('#ffffff');
    doc.restore();
    doc.save();
    doc.opacity(0.25).strokeColor('#10b981').lineWidth(1);
    doc.roundedRect(totalsStartX - 10, totalsBoxTop, 150, totalsBoxHeight, 10).stroke();
    doc.restore();
    // Accent bar on totals card
    const totalsAccent = doc.linearGradient(totalsStartX - 10, totalsBoxTop, totalsStartX + 140, totalsBoxTop);
    totalsAccent.stop(0, '#10b981').stop(1, '#34d399');
    doc.rect(totalsStartX - 10, totalsBoxTop, 150, 4).fill(totalsAccent);
 
    // Calculate totals
    const subtotal = Number(invoice.subtotal || 0);
    const tax = Number(invoice.tax || 0);
    const discount = Number(invoice.discount || 0);
    const total = Number(invoice.total || subtotal + tax - discount);
    
    // Subtotal
    doc.fontSize(11).font('Helvetica').fillColor('#6b7280');
    doc.text('Subtotal:', totalsLabelX, yPos);
    doc.text(`$${subtotal.toFixed(2)}`, totalsValueX, yPos, { align: 'right', width: amountWidth });
    yPos += 18;
    
    // Tax (if applicable)
    if (tax > 0) {
      doc.text('Tax:', totalsLabelX, yPos);
      doc.text(`$${tax.toFixed(2)}`, totalsValueX, yPos, { align: 'right', width: amountWidth });
      yPos += 18;
    }
    
    // Discount (if applicable)
    if (discount > 0) {
      doc.fillColor('#dc2626');
      doc.text('Discount:', totalsLabelX, yPos);
      doc.text(`-$${discount.toFixed(2)}`, totalsValueX, yPos, { align: 'right', width: amountWidth });
      yPos += 18;
      doc.fillColor('#6b7280'); // Reset color
    }
    
    // Separator line in totals box
    doc.strokeColor('#d1d5db').lineWidth(1).moveTo(totalsLabelX, yPos - 5).lineTo(totalsValueX + amountWidth, yPos - 5).stroke();
    yPos += 15;
    
    // Total amount - prominently displayed
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#10b981');
    doc.text('TOTAL:', totalsLabelX, yPos);
    doc.text(`$${total.toFixed(2)}`, totalsValueX, yPos, { align: 'right', width: amountWidth });
    
    yPos += 25;

    // Pay Now Button - Inside totals box with drop shadow
    const buttonWidth = 120;
    const buttonHeight = 32;
    const buttonX = totalsStartX + (150 - buttonWidth) / 2 - 10; // Center button in totals box
    const buttonY = yPos;
    
    // Drop shadow for button (slightly offset)
    doc.save();
    doc.fillOpacity(0.2);
    doc.roundedRect(buttonX + 2, buttonY + 2, buttonWidth, buttonHeight, 8).fill('#000000');
    doc.restore();
    
    // Button background with green gradient effect
    doc.save();
    const buttonGradient = doc.linearGradient(buttonX, buttonY, buttonX + buttonWidth, buttonY);
    buttonGradient.stop(0, '#10b981').stop(1, '#059669');
    doc.roundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 8).fill(buttonGradient);
    doc.restore();
    
    // Button text
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#ffffff');
    const textY = buttonY + (buttonHeight - 11) / 2; // Center text vertically
    doc.text('Pay Now', buttonX, textY, { 
      align: 'center', 
      width: buttonWidth 
    });
    
    // Make button clickable - placeholder URL for now (will be replaced with Stripe link)
    const paymentUrl = `https://payment.stripe.com/invoice/${invoice.invoiceNumber || 'draft'}`;
    doc.link(buttonX, buttonY, buttonWidth, buttonHeight, paymentUrl);
    
    yPos += buttonHeight + 15;

    // Notes Section
    if (invoice.notes && invoice.notes.trim()) {
      yPos += 30;
      doc.fontSize(12).font('Helvetica-Bold').fillColor('#374151').text('NOTES', margin, yPos);
      yPos += 20;
      doc.fontSize(10).font('Helvetica').fillColor('#6b7280').text(invoice.notes, margin, yPos, { width: pageWidth - 40, lineGap: 3 });
      yPos += 40;
    }
    
    // Footer positioned at bottom of page
    const actualFooterHeight = 40;
    const footerY = doc.page.height - margin - actualFooterHeight;
    
    // Only add footer if it won't overlap with content
    if (yPos + 20 < footerY) {
      // Footer separator line
      doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(margin, footerY).lineTo(pageWidth + margin, footerY).stroke();
      
      // Footer content - positioned at bottom
      doc.fontSize(8).font('Helvetica').fillColor('#9ca3af');
      doc.text('Thank you for your business!', margin, footerY + 8);
      
      // Compact payment instructions
      const paymentText = 'Payment due within 30 days. Late fees may apply.';
      doc.text(paymentText, margin, footerY + 20, { width: pageWidth - 100 });
      
      // Company website/contact (if available) - more compact
      if (companyProfile?.website || companyEmail) {
        const contactInfo = companyProfile?.website ? companyProfile.website : companyEmail;
        doc.text(contactInfo, pageWidth - 120, footerY + 8, { align: 'right', width: 120 });
      }
    }

    doc.end();
  });
}

// GET /api/invoices/:id/pdf - Generate and return PDF for client-side share
router.get('/:id/pdf', async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findByPk(id, {
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email', 'address'] },
        { model: LineItem, as: 'lineItems', attributes: ['id', 'description', 'quantity', 'rate', 'amount', 'tax'] },
        {
          model: User,
          as: 'user',
          include: [
            {
              model: CompanyProfile,
              as: 'companyProfile',
              attributes: ['name', 'email', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country', 'logoUrl']
            }
          ],
          attributes: ['id']
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    const companyProfile = invoice.user?.companyProfile;
    const pdfBuffer = await generateInvoicePDFBuffer(invoice, companyProfile);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length.toString());
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating invoice PDF:', error);
    return res.status(500).json({ success: false, message: 'Failed to generate PDF' });
  }
});

// GET /api/invoices - List all invoices (with comprehensive filtering and sorting)
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      status = '',
      customerId = '',
      startDate = '',
      endDate = '',
      templateId = '',
      year = '',
      month = '',
      minAmount = '',
      maxAmount = '',
      overdue = '',
      dueThisWeek = '',
      createdYear = '',
      createdMonth = ''
    } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const offset = (pageNum - 1) * limitNum;
    const whereClause = {};

    // Check if database is available
    try {

    // Build customer-level search filter (search by customer name/email)
    const customerInclude = {
      model: Customer,
      as: 'customer',
      attributes: ['id', 'name', 'email']
    };

    // Add search filter (customer name/email)
    if (search) {
      console.log(`[SEARCH] Searching for: "${search}"`);
      
      // Use OR logic to search across customer fields AND invoice fields
      whereClause[Op.or] = [
        // Search in customer name/email via association
        {
          '$customer.name$': { [Op.iLike]: `%${search}%` }
        },
        {
          '$customer.email$': { [Op.iLike]: `%${search}%` }
        },
        // Search in invoice fields
        { invoiceNumber: { [Op.iLike]: `%${search}%` } },
        { notes: { [Op.iLike]: `%${search}%` } }
      ];
      
      console.log(`[SEARCH] Where clause:`, whereClause);
    }

    // Add status filter
    if (status) {
      whereClause.status = status;
    }

    // Add customer filter
    if (customerId) {
      whereClause.customerId = customerId;
    }

    // Add template filter
    if (templateId) {
      whereClause.templateId = templateId;
    }

    // Add year and month filters for due date
    if (year || month) {
      whereClause.dueDate = {};
      if (year && month) {
        // Filter by specific month and year
        const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endOfMonth = new Date(parseInt(year), parseInt(month), 0);
        whereClause.dueDate[Op.gte] = startOfMonth;
        whereClause.dueDate[Op.lte] = endOfMonth;
      } else if (year) {
        // Filter by year only
        const startOfYear = new Date(parseInt(year), 0, 1);
        const endOfYear = new Date(parseInt(year), 11, 31);
        whereClause.dueDate[Op.gte] = startOfYear;
        whereClause.dueDate[Op.lte] = endOfYear;
      }
    }

    // Add year and month filters for creation date
    if (createdYear || createdMonth) {
      whereClause.createdAt = {};
      if (createdYear && createdMonth) {
        // Filter by specific month and year
        const startOfMonth = new Date(parseInt(createdYear), parseInt(createdMonth) - 1, 1);
        const endOfMonth = new Date(parseInt(createdYear), parseInt(createdMonth), 0);
        whereClause.createdAt[Op.gte] = startOfMonth;
        whereClause.createdAt[Op.lte] = endOfMonth;
      } else if (createdYear) {
        // Filter by year only
        const startOfYear = new Date(parseInt(createdYear), 0, 1);
        const endOfYear = new Date(parseInt(createdYear), 11, 31);
        whereClause.createdAt[Op.gte] = startOfYear;
        whereClause.createdAt[Op.lte] = endOfYear;
      }
    }

    // Add date range filter (fallback if year/month not specified)
    if (!year && !month && (startDate || endDate)) {
      if (!whereClause.dueDate) whereClause.dueDate = {};
      if (startDate) {
        whereClause.dueDate[Op.gte] = startDate;
      }
      if (endDate) {
        whereClause.dueDate[Op.lte] = endDate;
      }
    }

    // Add amount range filters
    if (minAmount || maxAmount) {
      whereClause.total = {};
      if (minAmount) {
        whereClause.total[Op.gte] = parseFloat(minAmount);
      }
      if (maxAmount) {
        whereClause.total[Op.lte] = parseFloat(maxAmount);
      }
    }

    // Add overdue filter
    if (overdue === 'true') {
      const today = new Date();
      whereClause.dueDate = { [Op.lt]: today };
      whereClause.status = { [Op.notIn]: ['Paid', 'Cancelled'] };
    }

    // Add due this week filter
    if (dueThisWeek === 'true') {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      
      whereClause.dueDate = {
        [Op.gte]: today,
        [Op.lte]: nextWeek
      };
      whereClause.status = { [Op.notIn]: ['Paid', 'Cancelled'] };
    }

    // Build order clause with validation
    const validSortFields = ['createdAt', 'dueDate', 'total', 'status', 'invoiceNumber'];
    const validatedSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const validatedSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
    const orderClause = [[validatedSortBy, validatedSortOrder]];

    const { count, rows: invoices } = await Invoice.findAndCountAll({
      where: whereClause,
      include: [
        customerInclude,
        {
          model: User,
          as: 'user',
          include: [
            {
              model: CompanyProfile,
              as: 'companyProfile',
              attributes: ['name', 'email', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country', 'logoUrl']
            }
          ],
          attributes: ['id', 'firstName', 'lastName']
        }
      ],
      distinct: true,
      subQuery: false,
      order: orderClause,
      limit: limitNum,
      offset
    });

    console.log(`[SEARCH] Query results - count: ${count}, invoices: ${invoices.length}`);
    if (invoices.length > 0) {
      console.log(`[SEARCH] First invoice:`, JSON.stringify(invoices[0], null, 2));
    }

    const totalPages = Math.ceil(count / limitNum);

    // Calculate summary statistics for the filtered results
    let summaryStats = [];
    try {
      const summaryQueryOptions = {
        where: whereClause,
        attributes: [
          [sequelize.fn('COUNT', sequelize.col('id')), 'totalCount'],
          [sequelize.fn('SUM', sequelize.col('total')), 'totalAmount'],
          [sequelize.fn('AVG', sequelize.col('total')), 'averageAmount'],
          'status'
        ],
        group: ['status'],
        raw: true
      };

      // If there's a search, include customer association for proper filtering
      if (search) {
        summaryQueryOptions.include = [customerInclude];
        summaryQueryOptions.distinct = true;
      }

      summaryStats = await Invoice.findAll(summaryQueryOptions);
      console.log(`[SUMMARY] Query results for search "${search}":`, summaryStats);
    } catch (e) {
      console.warn('Summary stats query failed, continuing without summary:', e?.message || e);
    }

      res.json({
        success: true,
        data: {
          invoices,
          pagination: {
            currentPage: pageNum,
            totalPages,
            totalItems: count,
            itemsPerPage: limitNum
          },
          summary: summaryStats,
          filters: {
            applied: {
              search: search || null,
              status: status || null,
              customerId: customerId || null,
              year: year || null,
              month: month || null,
              createdYear: createdYear || null,
              createdMonth: createdMonth || null,
              minAmount: minAmount || null,
              maxAmount: maxAmount || null,
              overdue: overdue === 'true',
              dueThisWeek: dueThisWeek === 'true'
            }
          }
        }
      });
    } catch (dbError) {
      console.log('⚠️  Database not available, using mock invoices data');
      
      // Mock invoices data for development
      const mockInvoices = [
        {
          id: 1,
          invoiceNumber: 'INV-001',
          status: 'Sent',
          total: 2500.00,
          dueDate: new Date('2024-02-15'),
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-15'),
          customer: {
            id: 1,
            name: 'Acme Corporation',
            email: 'contact@acme.com'
          },
          user: {
            id: 1,
            firstName: 'Admin',
            lastName: 'User'
          }
        },
        {
          id: 2,
          invoiceNumber: 'INV-002',
          status: 'Paid',
          total: 1800.00,
          dueDate: new Date('2024-01-30'),
          createdAt: new Date('2024-01-10'),
          updatedAt: new Date('2024-01-25'),
          customer: {
            id: 2,
            name: 'Tech Solutions Inc',
            email: 'info@techsolutions.com'
          },
          user: {
            id: 1,
            firstName: 'Admin',
            lastName: 'User'
          }
        },
        {
          id: 3,
          invoiceNumber: 'INV-003',
          status: 'Overdue',
          total: 3200.00,
          dueDate: new Date('2024-01-20'),
          createdAt: new Date('2024-01-05'),
          updatedAt: new Date('2024-01-05'),
          customer: {
            id: 3,
            name: 'Global Enterprises',
            email: 'sales@globalent.com'
          },
          user: {
            id: 1,
            firstName: 'Admin',
            lastName: 'User'
          }
        },
        {
          id: 4,
          invoiceNumber: 'INV-004',
          status: 'Draft',
          total: 1500.00,
          dueDate: new Date('2024-03-01'),
          createdAt: new Date('2024-02-20'),
          updatedAt: new Date('2024-02-20'),
          customer: {
            id: 1,
            name: 'Acme Corporation',
            email: 'contact@acme.com'
          },
          user: {
            id: 1,
            firstName: 'Admin',
            lastName: 'User'
          }
        }
      ];

      // Apply filters to mock data
      let filteredInvoices = mockInvoices;
      
      // Apply search filter
      if (search) {
        filteredInvoices = mockInvoices.filter(invoice => 
          invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
          invoice.customer.name.toLowerCase().includes(search.toLowerCase()) ||
          invoice.customer.email.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      // Apply status filter
      if (status) {
        filteredInvoices = filteredInvoices.filter(invoice => 
          invoice.status.toLowerCase() === status.toLowerCase()
        );
      }
      
      // Apply customer filter
      if (customerId) {
        filteredInvoices = filteredInvoices.filter(invoice => 
          invoice.customer.id === parseInt(customerId)
        );
      }

      // Apply pagination to mock data
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedInvoices = filteredInvoices.slice(startIndex, endIndex);

      // Calculate summary stats
      const summaryStats = {
        totalInvoices: filteredInvoices.length,
        totalAmount: filteredInvoices.reduce((sum, inv) => sum + inv.total, 0),
        paidInvoices: filteredInvoices.filter(inv => inv.status === 'Paid').length,
        overdueInvoices: filteredInvoices.filter(inv => inv.status === 'Overdue').length,
        draftInvoices: filteredInvoices.filter(inv => inv.status === 'Draft').length
      };

      res.json({
        success: true,
        data: {
          invoices: paginatedInvoices,
          pagination: {
            currentPage: pageNum,
            totalPages: Math.ceil(filteredInvoices.length / limitNum),
            totalItems: filteredInvoices.length,
            itemsPerPage: limitNum
          },
          summary: summaryStats,
          filters: {
            applied: {
              search: search || null,
              status: status || null,
              customerId: customerId || null,
              year: year || null,
              month: month || null,
              createdYear: createdYear || null,
              createdMonth: createdMonth || null,
              minAmount: minAmount || null,
              maxAmount: maxAmount || null,
              overdue: overdue === 'true',
              dueThisWeek: dueThisWeek === 'true'
            }
          }
        }
      });
    }

  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// GET /api/invoices/:id - Get invoice by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findByPk(id, {
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'email', 'address', 'paymentTerms']
        },
        {
          model: LineItem,
          as: 'lineItems',
          attributes: ['id', 'description', 'quantity', 'rate', 'amount', 'tax']
        },
        {
          model: User,
          as: 'user',
          include: [
            {
              model: CompanyProfile,
              as: 'companyProfile',
              attributes: ['name', 'email', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country', 'logoUrl']
            }
          ],
          attributes: ['id', 'firstName', 'lastName']
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    res.json({
      success: true,
      data: invoice
    });

  } catch (error) {
    console.error('Error fetching invoice:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// PATCH /api/invoices/:id - Partial update invoice (for status changes, etc.)
router.patch('/:id', [
  body('status').optional().isIn(['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled']).withMessage('Invalid status'),
  body('dueDate').optional().custom(validateDueDate).withMessage('Due date must be in the future'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('templateId').optional().isString().notEmpty().withMessage('Template ID must be a non-empty string')
], async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Protect paid invoices from modification
    if (invoice.status === 'Paid') {
      return res.status(403).json({
        success: false,
        message: 'Cannot modify a paid invoice. Paid invoices are immutable for financial record integrity.'
      });
    }

    // Update invoice
    await invoice.update(updateData);

    // Fetch updated invoice
    const updatedInvoice = await Invoice.findByPk(id, {
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'email', 'address']
        },
        {
          model: LineItem,
          as: 'lineItems',
          attributes: ['id', 'description', 'quantity', 'rate', 'amount', 'tax']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice
    });

  } catch (error) {
    console.error('Error updating invoice:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// PUT /api/invoices/:id - Full update invoice (including line items)
router.put('/:id', [
  body('customerId').optional().isInt().withMessage('Customer ID must be a valid integer'),
  body('templateId').optional().isString().notEmpty().withMessage('Template ID is required'),
  body('dueDate').optional().custom(validateDueDate).withMessage('Due date must be in the future'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('lineItems').optional().isArray().withMessage('Line items must be an array'),
  body('subtotal').optional().isFloat({ min: 0 }).withMessage('Subtotal must be non-negative'),
  body('tax').optional().isFloat({ min: 0 }).withMessage('Tax amount must be non-negative'),
  body('total').optional().isFloat({ min: 0 }).withMessage('Total must be non-negative')
], async (req, res) => {
  // Start database transaction
  const transaction = await sequelize.transaction();
  
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const invoice = await Invoice.findByPk(id, { transaction });
    if (!invoice) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Protect paid invoices from modification
    if (invoice.status === 'Paid') {
      await transaction.rollback();
      return res.status(403).json({
        success: false,
        message: 'Cannot modify a paid invoice. Paid invoices are immutable for financial record integrity.'
      });
    }

    // Update invoice
    await invoice.update(updateData, { transaction });

    // Update line items if provided
    if (updateData.lineItems) {
      // Delete existing line items
      await LineItem.destroy({ where: { invoiceId: id }, transaction });

      // Create new line items
      const lineItemPromises = updateData.lineItems.map(item => 
        LineItem.create({
          invoiceId: id,
          description: item.description,
          quantity: item.quantity,
          rate: item.rate,
          amount: item.amount,
          tax: item.tax
        }, { transaction })
      );

      await Promise.all(lineItemPromises);
    }

    // Commit transaction
    await transaction.commit();

    // Fetch updated invoice
    const updatedInvoice = await Invoice.findByPk(id, {
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'email', 'address']
        },
        {
          model: LineItem,
          as: 'lineItems',
          attributes: ['id', 'description', 'quantity', 'rate', 'amount', 'tax']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice
    });

  } catch (error) {
    // Rollback transaction on error
    await transaction.rollback();
    
    console.error('Error updating invoice:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

// DELETE /api/invoices/:id - Delete invoice
router.delete('/:id', async (req, res) => {
  // Start database transaction
  const transaction = await sequelize.transaction();
  
  try {
    const { id } = req.params;

    const invoice = await Invoice.findByPk(id, { transaction });
    if (!invoice) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Check if invoice can be deleted (only drafts can be deleted)
    if (invoice.status !== 'Draft') {
      await transaction.rollback();
      return res.status(403).json({
        success: false,
        message: invoice.status === 'Paid' 
          ? 'Cannot delete a paid invoice. Paid invoices are immutable for financial record integrity.'
          : 'Only draft invoices can be deleted'
      });
    }

    // Delete line items first (due to foreign key constraint)
    await LineItem.destroy({ where: { invoiceId: id }, transaction });
    
    // Delete invoice
    await invoice.destroy({ transaction });

    // Commit transaction
    await transaction.commit();

    res.json({
      success: true,
      message: 'Invoice deleted successfully'
    });

  } catch (error) {
    // Rollback transaction on error
    await transaction.rollback();
    
    console.error('Error deleting invoice:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

module.exports = router;
