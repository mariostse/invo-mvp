const express = require('express');
const { body, param, validationResult } = require('express-validator');
const passport = require('passport');
const { Customer } = require('../models');

const router = express.Router();

// Middleware to check if user is authenticated (disabled)
const requireAuth = (req, res, next) => next();

// Validation middleware
const validateCustomer = [
  // Accept name from name or companyName/contactPerson, then validate
  body('name')
    .customSanitizer((value, { req }) => {
      const computed = value || req.body.companyName || req.body.contactPerson || '';
      return String(computed);
    })
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Name is required and must be less than 255 characters'),
  // Accept email from email or contactEmail, then validate
  body('email')
    .customSanitizer((value, { req }) => {
      const computed = value || req.body.contactEmail || '';
      return String(computed);
    })
    .isEmail()
    .normalizeEmail()
    .withMessage('Must be a valid email address'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Address must be less than 1000 characters'),
  body('paymentTerms')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Payment terms must be less than 100 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Phone must be less than 50 characters'),
  body('website')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Website must be less than 255 characters'),
  body('taxNumber')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Tax number must be less than 100 characters'),
  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
];

const validateId = [
  param('id').isInt({ min: 1 }).withMessage('Invalid customer ID')
];

// POST /api/customers - Create new customer
router.post('/', requireAuth, [
  body('email').isEmail().withMessage('Valid email is required'),
  body('companyName').notEmpty().withMessage('Company name is required'),
  body('paymentTerms').optional().isInt({ min: 1, max: 365 }).withMessage('Payment terms must be between 1 and 365 days'),
  body('creditLimit').optional().isFloat({ min: 0 }).withMessage('Credit limit must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Set default values
    const customerData = {
      userId: 1, // Default user ID for now
      name: req.body.companyName || req.body.name,
      companyName: req.body.companyName,
      contactPerson: req.body.contactPerson,
      email: req.body.email,
      phone: req.body.phone,
      website: req.body.website,
      taxNumber: req.body.taxNumber,
      address: req.body.address,
      billingAddressLine1: req.body.billingAddressLine1,
      billingCity: req.body.billingCity,
      billingState: req.body.billingState,
      billingPostalCode: req.body.billingPostalCode,
      billingCountry: req.body.billingCountry || 'USA',
      shippingAddressLine1: req.body.shippingAddressLine1,
      shippingCity: req.body.shippingCity,
      shippingState: req.body.shippingState,
      shippingPostalCode: req.body.shippingPostalCode,
      shippingCountry: req.body.shippingCountry || 'USA',
      paymentTerms: req.body.paymentTerms || 30,
      creditLimit: req.body.creditLimit || 0,
      currency: req.body.currency || 'USD',
      status: req.body.status || 'active',
      notes: req.body.notes
    };

    const customer = await Customer.create(customerData);

    res.status(201).json({
      success: true,
      data: customer,
      message: 'Customer created successfully'
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create customer',
      error: error.message
    });
  }
});

// GET /api/customers - List all customers with pagination, search, and analytics
router.get('/', requireAuth, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      sortBy = 'name', 
      sortOrder = 'ASC',
      includeAnalytics = 'false',
      year = '',
      minInvoices = '',
      maxInvoices = ''
    } = req.query;
    
    // Check if database is available
    try {
      const { Op, fn, col, literal } = require('sequelize');
      const { Invoice, Payment } = require('../models');
    
    // Build where clause for search
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Validate sort parameters
    const validSortFields = ['name', 'email', 'createdAt', 'updatedAt', 'totalInvoices', 'totalRevenue', 'paidInvoices'];
    const validSortOrders = ['ASC', 'DESC'];
    
    const validatedSortBy = validSortFields.includes(sortBy) ? sortBy : 'name';
    const validatedSortOrder = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

    const offset = (page - 1) * limit;
    
    // Base query options
    const queryOptions = {
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: ['id', 'name', 'email', 'address', 'paymentTerms', 'phone', 'website', 'taxNumber', 'notes', 'createdAt', 'updatedAt']
    };

    // Add analytics if requested
    if (includeAnalytics === 'true') {
      // Build invoice where clause for year filtering
      const invoiceWhere = {};
      if (year) {
        const startOfYear = new Date(parseInt(year), 0, 1);
        const endOfYear = new Date(parseInt(year), 11, 31);
        invoiceWhere.createdAt = {
          [Op.gte]: startOfYear,
          [Op.lte]: endOfYear
        };
      }

      queryOptions.include = [
        {
          model: Invoice,
          as: 'invoices',
          where: invoiceWhere,
          required: false,
          attributes: [],
          include: [
            {
              model: Payment,
              as: 'payments',
              required: false,
              attributes: []
            }
          ]
        }
      ];

      queryOptions.attributes = [
        'id', 'name', 'email', 'address', 'paymentTerms', 'createdAt', 'updatedAt',
        [fn('COUNT', fn('DISTINCT', col('invoices.id'))), 'totalInvoices'],
        [fn('SUM', col('invoices.total')), 'totalRevenue'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN invoices.status = 'Paid' THEN invoices.id END`)
        )), 'paidInvoices'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN invoices.status = 'Overdue' THEN invoices.id END`)
        )), 'overdueInvoices'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN invoices.due_date < NOW() AND invoices.status NOT IN ('Paid', 'Cancelled') THEN invoices.id END`)
        )), 'lateInvoices'],
        [fn('AVG', 
          literal(`CASE WHEN invoices.status = 'Paid' THEN 
            EXTRACT(DAY FROM payments.payment_date - invoices.created_at) 
          END`)
        ), 'avgPaymentDays']
      ];

      queryOptions.group = ['Customer.id'];
      queryOptions.subQuery = false;

      // Handle sorting by computed fields
      if (['totalInvoices', 'totalRevenue', 'paidInvoices'].includes(validatedSortBy)) {
        queryOptions.order = [[literal(validatedSortBy), validatedSortOrder]];
      } else {
        queryOptions.order = [[validatedSortBy, validatedSortOrder]];
      }

    } else {
      queryOptions.order = [[validatedSortBy, validatedSortOrder]];
    }

    // Execute query
    let customers, count;
    
    if (includeAnalytics === 'true') {
      // For analytics, we need to do a separate count query
      const countResult = await Customer.count({ where: whereClause });
      const rows = await Customer.findAll(queryOptions);
      
      customers = rows;
      count = countResult;
    } else {
      const result = await Customer.findAndCountAll(queryOptions);
      customers = result.rows;
      count = result.count;
    }

    // Apply post-query filters for analytics
    if (includeAnalytics === 'true') {
      if (minInvoices || maxInvoices) {
        customers = customers.filter(customer => {
          const invoiceCount = parseInt(customer.dataValues.totalInvoices) || 0;
          const meetsMin = !minInvoices || invoiceCount >= parseInt(minInvoices);
          const meetsMax = !maxInvoices || invoiceCount <= parseInt(maxInvoices);
          return meetsMin && meetsMax;
        });
        count = customers.length;
      }
    }

    const totalPages = Math.ceil(count / limit);

    // Calculate summary statistics
    const summaryStats = includeAnalytics === 'true' ? {
      totalCustomers: count,
      avgInvoicesPerCustomer: customers.length > 0 
        ? customers.reduce((sum, c) => sum + (parseInt(c.dataValues.totalInvoices) || 0), 0) / customers.length 
        : 0,
      avgRevenuePerCustomer: customers.length > 0 
        ? customers.reduce((sum, c) => sum + (parseFloat(c.dataValues.totalRevenue) || 0), 0) / customers.length 
        : 0,
      topCustomers: customers
        .sort((a, b) => (parseFloat(b.dataValues.totalRevenue) || 0) - (parseFloat(a.dataValues.totalRevenue) || 0))
        .slice(0, 5)
        .map(c => ({
          id: c.id,
          name: c.name,
          totalRevenue: parseFloat(c.dataValues.totalRevenue) || 0,
          totalInvoices: parseInt(c.dataValues.totalInvoices) || 0
        }))
    } : null;

      res.json({
        success: true,
        data: customers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: count,
          itemsPerPage: parseInt(limit),
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        },
        summary: summaryStats,
        filters: {
          applied: {
            search: search || null,
            year: year || null,
            minInvoices: minInvoices || null,
            maxInvoices: maxInvoices || null,
            includeAnalytics: includeAnalytics === 'true'
          }
        }
      });
    } catch (dbError) {
      console.log('⚠️  Database not available, using mock customers data');
      
      // Mock customers data for development
      const mockCustomers = [
        {
          id: 1,
          name: 'Acme Corporation',
          email: 'contact@acme.com',
          phone: '+1-555-0123',
          address: '123 Business St, New York, NY 10001',
          paymentTerms: 'Net 30',
          website: 'https://acme.com',
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-15'),
          dataValues: {
            totalInvoices: 5,
            totalRevenue: 15000.00,
            paidInvoices: 3
          }
        },
        {
          id: 2,
          name: 'Tech Solutions Inc',
          email: 'info@techsolutions.com',
          phone: '+1-555-0456',
          address: '456 Tech Ave, San Francisco, CA 94105',
          paymentTerms: 'Net 15',
          website: 'https://techsolutions.com',
          createdAt: new Date('2024-02-10'),
          updatedAt: new Date('2024-02-10'),
          dataValues: {
            totalInvoices: 8,
            totalRevenue: 25000.00,
            paidInvoices: 6
          }
        },
        {
          id: 3,
          name: 'Global Enterprises',
          email: 'sales@globalent.com',
          phone: '+1-555-0789',
          address: '789 Global Blvd, Chicago, IL 60601',
          paymentTerms: 'Net 45',
          website: 'https://globalent.com',
          createdAt: new Date('2024-03-05'),
          updatedAt: new Date('2024-03-05'),
          dataValues: {
            totalInvoices: 12,
            totalRevenue: 45000.00,
            paidInvoices: 9
          }
        }
      ];

      // Apply search filter to mock data
      let filteredCustomers = mockCustomers;
      if (search) {
        filteredCustomers = mockCustomers.filter(customer => 
          customer.name.toLowerCase().includes(search.toLowerCase()) ||
          customer.email.toLowerCase().includes(search.toLowerCase()) ||
          customer.address.toLowerCase().includes(search.toLowerCase())
        );
      }

      // Apply pagination to mock data
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + parseInt(limit);
      const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);

      res.json({
        success: true,
        data: paginatedCustomers,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(filteredCustomers.length / limit),
          totalItems: filteredCustomers.length,
          itemsPerPage: parseInt(limit),
          hasNextPage: page < Math.ceil(filteredCustomers.length / limit),
          hasPrevPage: page > 1
        },
        summary: includeAnalytics === 'true' ? {
          totalCustomers: filteredCustomers.length,
          avgInvoicesPerCustomer: filteredCustomers.length > 0 
            ? filteredCustomers.reduce((sum, c) => sum + (c.dataValues.totalInvoices || 0), 0) / filteredCustomers.length 
            : 0,
          avgRevenuePerCustomer: filteredCustomers.length > 0 
            ? filteredCustomers.reduce((sum, c) => sum + (c.dataValues.totalRevenue || 0), 0) / filteredCustomers.length 
            : 0,
          topCustomers: filteredCustomers
            .sort((a, b) => (b.dataValues.totalRevenue || 0) - (a.dataValues.totalRevenue || 0))
            .slice(0, 5)
            .map(c => ({
              id: c.id,
              name: c.name,
              totalRevenue: c.dataValues.totalRevenue || 0,
              totalInvoices: c.dataValues.totalInvoices || 0
            }))
        } : null,
        filters: {
          applied: {
            search: search || null,
            year: year || null,
            minInvoices: minInvoices || null,
            maxInvoices: maxInvoices || null,
            includeAnalytics: includeAnalytics === 'true'
          }
        }
      });
    }
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/customers/:id - Get customer by ID with detailed statistics
router.get('/:id', requireAuth, validateId, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (process.env.NODE_ENV !== 'production') {
        try {
          console.warn('[GET /api/customers/:id] Validation failed', {
            params: req.params,
            errors: errors.array()
          });
        } catch (_) {}
      }
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { Op, fn, col, literal } = require('sequelize');
    const { Invoice, Payment } = require('../models');

    // Get customer basic info with all fields
    const customer = await Customer.findByPk(req.params.id, {
      attributes: [
        'id', 'userId', 'name', 'companyName', 'contactPerson', 'email', 'phone', 'website', 'taxNumber',
        'address', 'billingAddressLine1', 'billingCity', 'billingState', 'billingPostalCode', 'billingCountry',
        'shippingAddressLine1', 'shippingCity', 'shippingState', 'shippingPostalCode', 'shippingCountry',
        'paymentTerms', 'creditLimit', 'currency', 'status', 'notes', 'createdAt', 'updatedAt'
      ]
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get detailed statistics - simplified approach
    const invoiceStats = await Invoice.findAll({
      where: { customerId: req.params.id },
      attributes: [
        [fn('COUNT', fn('DISTINCT', col('id'))), 'totalInvoices'],
        [fn('SUM', col('total')), 'totalRevenue'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN status = 'Paid' THEN id END`)
        )), 'paidInvoices'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN status = 'Sent' THEN id END`)
        )), 'sentInvoices'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN status = 'Draft' THEN id END`)
        )), 'draftInvoices'],
        [fn('COUNT', fn('DISTINCT', 
          literal(`CASE WHEN status = 'Overdue' THEN id END`)
        )), 'overdueInvoices'],
        [fn('SUM', 
          literal(`CASE WHEN status = 'Paid' THEN total ELSE 0 END`)
        ), 'totalPaid'],
        [fn('SUM', 
          literal(`CASE WHEN status IN ('Sent', 'Overdue') THEN total ELSE 0 END`)
        ), 'totalOutstanding'],
        [fn('MIN', col('created_at')), 'firstInvoiceDate'],
        [fn('MAX', col('created_at')), 'lastInvoiceDate']
      ],
      raw: true
    });

    const stats = invoiceStats[0] || {};

    // Get recent invoices - simplified
    const recentInvoices = await Invoice.findAll({
      where: { customerId: req.params.id },
      attributes: ['id', 'invoice_number', 'status', 'total', 'created_at', 'due_date'],
      order: [['created_at', 'DESC']],
      limit: 10
    });

    // Get recent payments - simplified
    const recentPayments = await Payment.findAll({
      where: { customerId: req.params.id },
      attributes: ['id', 'amount', 'paymentDate', 'status', 'paymentMethod', 'notes'],
      order: [['paymentDate', 'DESC']],
      limit: 10
    });

    // Calculate additional metrics
    const totalInvoices = parseInt(stats.totalInvoices) || 0;
    const totalRevenue = parseFloat(stats.totalRevenue) || 0;
    const totalPaid = parseFloat(stats.totalPaid) || 0;
    const totalOutstanding = parseFloat(stats.totalOutstanding) || 0;

    res.json({
      success: true,
      data: {
        customer,
        statistics: {
          totalInvoices,
          totalRevenue,
          totalPaid,
          totalOutstanding,
          paidInvoices: parseInt(stats.paidInvoices) || 0,
          sentInvoices: parseInt(stats.sentInvoices) || 0,
          draftInvoices: parseInt(stats.draftInvoices) || 0,
          overdueInvoices: parseInt(stats.overdueInvoices) || 0,
          avgPaymentDays: 0, // Simplified for now
          firstInvoiceDate: stats.firstInvoiceDate,
          lastInvoiceDate: stats.lastInvoiceDate,
          paymentRate: totalInvoices > 0 ? Math.round((parseInt(stats.paidInvoices) / totalInvoices) * 100) : 0
        },
        recentInvoices,
        recentPayments
      }
    });
  } catch (error) {
    console.error('Error fetching customer profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/customers - Create new customer (manual validation for robustness)
router.post('/', requireAuth, async (req, res) => {
  try {
    // Accept payload from body or query as a resilience fallback
    const hasBody = req.body && Object.keys(req.body).length > 0;
    const body = hasBody ? req.body : (req.query || {});
    if (process.env.NODE_ENV !== 'production') {
      try { console.log('[POST /api/customers] Body received:', body); } catch (_) {}
    }
    const name = String((body.name || body.companyName || body.contactPerson || '')).trim();
    const email = String((body.email || body.contactEmail || '')).trim();

    const errors = [];
    if (!name || name.length > 255) {
      errors.push({ param: 'name', msg: 'Name is required and must be less than 255 characters' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      errors.push({ param: 'email', msg: 'Must be a valid email address' });
    }

    if (errors.length) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[POST /api/customers] Manual validation failed', { body, errors });
      }
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    // Check for duplicate email
    const existingCustomer = await Customer.findOne({ where: { email } });
    if (existingCustomer) {
      return res.status(409).json({ success: false, message: 'Customer with this email already exists' });
    }

    // Resolve userId from session or default to 1 for dev
    let userId = 1;
    if (req.user && req.user.id) {
      userId = req.user.id;
    } else if (req.session && req.session.passport && req.session.passport.user) {
      userId = req.session.passport.user.id || req.session.passport.user;
    }

    const customer = await Customer.create({
      userId,
      name,
      email,
      address: body.address || null,
      paymentTerms: body.paymentTerms || 'Net 30',
      phone: body.phone || null,
      website: body.website || null,
      taxNumber: body.taxNumber || null,
      notes: body.notes || null
    });

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        address: customer.address,
        paymentTerms: customer.paymentTerms,
        phone: customer.phone,
        website: customer.website,
        taxNumber: customer.taxNumber,
        notes: customer.notes,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt
      }
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({ success: false, message: 'Failed to create customer', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
});

// PUT /api/customers/:id - Update customer
router.put('/:id', requireAuth, [...validateId, ...validateCustomer], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Check if email is being changed and if it conflicts with another customer
    if (req.body.email && req.body.email !== customer.email) {
      const existingCustomer = await Customer.findOne({
        where: { 
          email: req.body.email,
          id: { [require('sequelize').Op.ne]: req.params.id }
        }
      });

      if (existingCustomer) {
        return res.status(409).json({
          success: false,
          message: 'Customer with this email already exists'
        });
      }
    }

    await customer.update({
      name: req.body.name,
      email: req.body.email,
      address: req.body.address || null,
      paymentTerms: req.body.paymentTerms || 'Net 30',
      phone: req.body.phone || null,
      website: req.body.website || null,
      taxNumber: req.body.taxNumber || null,
      notes: req.body.notes || null
    });

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        address: customer.address,
        paymentTerms: customer.paymentTerms,
        phone: customer.phone,
        website: customer.website,
        taxNumber: customer.taxNumber,
        notes: customer.notes,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt
      }
    });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update customer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', requireAuth, validateId, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Check if customer has invoices (RESTRICT on delete)
    const invoiceCount = await customer.countInvoices();
    if (invoiceCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete customer. They have ${invoiceCount} invoice(s) associated with them.`
      });
    }

    await customer.destroy();

    res.json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// PUT /api/customers/:id - Update customer
router.put('/:id', requireAuth, validateId, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Update customer with provided data
    await customer.update(req.body);

    res.json({
      success: true,
      data: customer,
      message: 'Customer updated successfully'
    });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update customer',
      error: error.message
    });
  }
});

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', requireAuth, validateId, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    await customer.destroy();

    res.json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer',
      error: error.message
    });
  }
});

module.exports = router;
