const express = require('express');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const { Invoice, Payment, Customer, sequelize } = require('../models');
const stripeService = require('../services/stripeService');
const { Op, fn, col, literal } = require('sequelize');

const router = express.Router();

// NOTE: Auth temporarily disabled for live preview
// router.use(passport.authenticate('jwt', { session: false }));

/**
 * GET /api/payments
 * Get all payments with comprehensive filtering and pagination
 */
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      invoiceId,
      customerId,
      status,
      startDate,
      endDate,
      paymentMethod,
      year,
      month,
      minAmount,
      maxAmount,
      overdue,
      pending,
      dueThisWeek,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const whereClause = {};
    const invoiceWhereClause = {};
    
    if (invoiceId) whereClause.invoiceId = invoiceId;
    if (customerId) whereClause.customerId = customerId;
    if (paymentMethod) whereClause.paymentMethod = paymentMethod;

    // Enhanced status filtering
    if (status) {
      whereClause.status = status;
    } else {
      // Handle special status filters
      if (pending === 'true') {
        whereClause.status = 'pending';
      }
    }

    // Amount range filtering
    if (minAmount || maxAmount) {
      whereClause.amount = {};
      if (minAmount) whereClause.amount[Op.gte] = parseFloat(minAmount);
      if (maxAmount) whereClause.amount[Op.lte] = parseFloat(maxAmount);
    }

    // Date filtering - year and month
    if (year || month) {
      whereClause.paymentDate = {};
      if (year && month) {
        const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endOfMonth = new Date(parseInt(year), parseInt(month), 0);
        whereClause.paymentDate[Op.gte] = startOfMonth;
        whereClause.paymentDate[Op.lte] = endOfMonth;
      } else if (year) {
        const startOfYear = new Date(parseInt(year), 0, 1);
        const endOfYear = new Date(parseInt(year), 11, 31);
        whereClause.paymentDate[Op.gte] = startOfYear;
        whereClause.paymentDate[Op.lte] = endOfYear;
      }
    }
    
    // Date range filtering (fallback)
    if (!year && !month && (startDate || endDate)) {
      if (!whereClause.paymentDate) whereClause.paymentDate = {};
      if (startDate) whereClause.paymentDate[Op.gte] = startDate;
      if (endDate) whereClause.paymentDate[Op.lte] = endDate;
    }

    // Special filters for invoice-related statuses
    if (overdue === 'true') {
      const today = new Date();
      invoiceWhereClause.dueDate = { [Op.lt]: today };
      invoiceWhereClause.status = { [Op.notIn]: ['Paid', 'Cancelled'] };
    }

    if (dueThisWeek === 'true') {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      
      invoiceWhereClause.dueDate = {
        [Op.gte]: today,
        [Op.lte]: nextWeek
      };
      invoiceWhereClause.status = { [Op.notIn]: ['Paid', 'Cancelled'] };
    }

    const offset = (page - 1) * limit;

    // Validate sorting
    const validSortFields = ['createdAt', 'paymentDate', 'amount', 'status', 'paymentMethod'];
    const validatedSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const validatedSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
    
    const { count, rows: payments } = await Payment.findAndCountAll({
      where: whereClause,
      include: [
        { 
          model: Invoice, 
          as: 'invoice', 
          attributes: ['invoiceNumber', 'total', 'status', 'dueDate'],
          where: Object.keys(invoiceWhereClause).length > 0 ? invoiceWhereClause : undefined
        },
        { model: Customer, as: 'customer', attributes: ['name', 'email'] }
      ],
      order: [[validatedSortBy, validatedSortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Calculate summary statistics
    const totalPayments = await Payment.findAll({
      where: whereClause,
      include: Object.keys(invoiceWhereClause).length > 0 ? [
        { 
          model: Invoice, 
          as: 'invoice', 
          where: invoiceWhereClause,
          attributes: []
        }
      ] : [],
      attributes: [
        [fn('COUNT', col('Payment.id')), 'totalCount'],
        [fn('SUM', col('Payment.amount')), 'totalAmount'],
        [fn('AVG', col('Payment.amount')), 'averageAmount'],
        'status'
      ],
      group: ['status'],
      raw: true
    });

    // Calculate overdue and due this week counts for context
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const overdueCount = await Invoice.count({
      where: {
        dueDate: { [Op.lt]: today },
        status: { [Op.notIn]: ['Paid', 'Cancelled'] }
      }
    });

    const dueThisWeekCount = await Invoice.count({
      where: {
        dueDate: {
          [Op.gte]: today,
          [Op.lte]: nextWeek
        },
        status: { [Op.notIn]: ['Paid', 'Cancelled'] }
      }
    });

    res.json({
      success: true,
      data: {
        payments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        },
        summary: {
          byStatus: totalPayments,
          overdue: overdueCount,
          dueThisWeek: dueThisWeekCount
        },
        filters: {
          applied: {
            status: status || null,
            paymentMethod: paymentMethod || null,
            year: year || null,
            month: month || null,
            minAmount: minAmount || null,
            maxAmount: maxAmount || null,
            overdue: overdue === 'true',
            pending: pending === 'true',
            dueThisWeek: dueThisWeek === 'true'
          }
        }
      }
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch payments',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
});

/**
 * GET /api/payments/:id
 * Get a specific payment by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: [
        { model: Invoice, as: 'invoice' },
        { model: Customer, as: 'customer' }
      ]
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ error: 'Failed to fetch payment' });
  }
});

/**
 * POST /api/payments
 * Create a new payment (manual entry)
 */
router.post('/', [
  body('invoiceId').isUUID().notEmpty(),
  body('customerId').isUUID().notEmpty(),
  body('amount').isFloat({ min: 0.01, max: 999999.99 }),
  body('paymentDate').isISO8601().toDate(),
  body('paymentMethod').isIn(['manual', 'bank_transfer', 'check', 'cash']),
  body('notes').optional().isString().trim(),
  body('reference').optional().isString().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      invoiceId,
      customerId,
      amount,
      paymentDate,
      paymentMethod,
      notes,
      reference
    } = req.body;

    // Verify invoice exists and belongs to customer
    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    if (invoice.customerId !== customerId) {
      return res.status(400).json({ error: 'Invoice does not belong to specified customer' });
    }

    // Check if invoice is already paid
    if (invoice.status === 'Paid') {
      return res.status(400).json({ error: 'Invoice is already fully paid' });
    }

    // Calculate outstanding balance
    const existingPayments = await Payment.findAll({
      where: { 
        invoiceId,
        status: 'completed'
      }
    });

    const totalPaid = existingPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    const outstandingBalance = parseFloat(invoice.total) - totalPaid;

    if (amount > outstandingBalance) {
      return res.status(400).json({ 
        error: `Payment amount exceeds outstanding balance of $${outstandingBalance.toFixed(2)}` 
      });
    }

    // Create payment record
    const payment = await Payment.create({
      invoiceId,
      customerId,
      amount,
      paymentDate,
      paymentMethod,
      status: 'completed',
      notes,
      reference
    });

    // Update invoice status
    await stripeService.updateInvoiceStatus(invoiceId);

    // Fetch updated payment with associations
    const createdPayment = await Payment.findByPk(payment.id, {
      include: [
        { model: Invoice, as: 'invoice' },
        { model: Customer, as: 'customer' }
      ]
    });

    res.status(201).json(createdPayment);
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

/**
 * POST /api/payments/stripe/checkout
 * Create Stripe checkout session
 */
router.post('/stripe/checkout', [
  body('invoiceId').isUUID().notEmpty(),
  body('successUrl').isURL(),
  body('cancelUrl').isURL()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { invoiceId, successUrl, cancelUrl } = req.body;

    const result = await stripeService.createCheckoutSession(invoiceId, successUrl, cancelUrl);
    
    res.json(result);
  } catch (error) {
    console.error('Error creating Stripe checkout:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/payments/stripe/webhook
 * Handle Stripe webhook events
 */
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    if (endpointSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } else {
      // For testing without webhook secret
      event = JSON.parse(req.body);
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    await stripeService.handleWebhook(event);
    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * PATCH /api/payments/:id
 * Update payment status or details
 */
router.patch('/:id', [
  body('status').optional().isIn(['pending', 'completed', 'failed', 'refunded']),
  body('notes').optional().isString().trim(),
  body('reference').optional().isString().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    const { status, notes, reference } = req.body;
    
    if (status) payment.status = status;
    if (notes !== undefined) payment.notes = notes;
    if (reference !== undefined) payment.reference = reference;

    await payment.save();

    // Update invoice status if payment status changed
    if (status && status !== payment.status) {
      await stripeService.updateInvoiceStatus(payment.invoiceId);
    }

    res.json(payment);
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ error: 'Failed to update payment' });
  }
});

/**
 * DELETE /api/payments/:id
 * Delete a payment (only if status is pending)
 */
router.delete('/:id', async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.status !== 'pending') {
      return res.status(400).json({ 
        error: 'Cannot delete completed, failed, or refunded payments' 
      });
    }

    await payment.destroy();
    
    // Update invoice status
    await stripeService.updateInvoiceStatus(payment.invoiceId);

    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ error: 'Failed to delete payment' });
  }
});

/**
 * GET /api/payments/invoice/:invoiceId
 * Get all payments for a specific invoice
 */
router.get('/invoice/:invoiceId', async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { invoiceId: req.params.invoiceId },
      include: [
        { model: Customer, as: 'customer', attributes: ['name', 'email'] }
      ],
      order: [['paymentDate', 'DESC']]
    });

    res.json(payments);
  } catch (error) {
    console.error('Error fetching invoice payments:', error);
    res.status(500).json({ error: 'Failed to fetch invoice payments' });
  }
});

/**
 * GET /api/payments/customer/:customerId
 * Get all payments for a specific customer
 */
router.get('/customer/:customerId', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: payments } = await Payment.findAndCountAll({
      where: { customerId: req.params.customerId },
      include: [
        { model: Invoice, as: 'invoice', attributes: ['invoiceNumber', 'total', 'status'] }
      ],
      order: [['paymentDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching customer payments:', error);
    res.status(500).json({ error: 'Failed to fetch customer payments' });
  }
});

module.exports = router;
