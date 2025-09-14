const express = require('express');
const passport = require('passport');
const { Invoice, Customer, Payment } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const { Parser } = require('json2csv');

const router = express.Router();

// NOTE: Auth temporarily disabled for live preview
// router.use(passport.authenticate('jwt', { session: false }));

/**
 * GET /api/reports/dashboard-summary
 * Get dashboard summary statistics with filtering support
 */
router.get('/dashboard-summary', async (req, res) => {
  try {
    const { years, month } = req.query;
    let whereClause = {};
    
    // Build date filter
    if (years || month) {
      whereClause.createdAt = {};
      
      if (years && month) {
        const yearList = years.split(',').map(y => parseInt(y.trim()));
        const monthNum = parseInt(month);
        
        // For specific year(s) and month combination
        const dateRanges = yearList.map(year => ({
          [Op.and]: [
            { createdAt: { [Op.gte]: new Date(year, monthNum - 1, 1) } },
            { createdAt: { [Op.lte]: new Date(year, monthNum, 0) } }
          ]
        }));
        
        whereClause[Op.or] = dateRanges;
        delete whereClause.createdAt;
      } else if (years) {
        const yearList = years.split(',').map(y => parseInt(y.trim()));
        const dateRanges = yearList.map(year => ({
          [Op.and]: [
            { createdAt: { [Op.gte]: new Date(year, 0, 1) } },
            { createdAt: { [Op.lte]: new Date(year, 11, 31) } }
          ]
        }));
        
        whereClause[Op.or] = dateRanges;
        delete whereClause.createdAt;
      }
    }
    
    console.log('Dashboard summary whereClause:', JSON.stringify(whereClause, null, 2));
    
    // Get revenue from paid invoices
    const paidInvoicesSum = await Invoice.sum('total', {
      where: {
        ...whereClause,
        status: 'Paid'
      }
    }) || 0;
    
    // Get pending amount from sent invoices
    const pendingSum = await Invoice.sum('total', {
      where: {
        ...whereClause,
        status: 'Sent'
      }
    }) || 0;
    
    // Get overdue amount
    const today = new Date();
    const overdueSum = await Invoice.sum('total', {
      where: {
        ...whereClause,
        status: { [Op.in]: ['Sent', 'Overdue'] },
        dueDate: { [Op.lt]: today }
      }
    }) || 0;
    
    // Get unique customer count
    const uniqueCustomers = await Invoice.count({
      where: whereClause,
      distinct: true,
      col: 'customerId'
    }) || 0;
    
    // Get invoice counts by status
    const statusCounts = await Invoice.findAll({
      where: whereClause,
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM', col('total')), 'total']
      ],
      group: ['status'],
      raw: true
    });
    
    res.json({
      summary: {
        totalRevenue: paidInvoicesSum,
        pendingAmount: pendingSum,
        overdueAmount: overdueSum,
        customerCount: uniqueCustomers
      },
      statusBreakdown: statusCounts.map(item => ({
        status: item.status,
        count: parseInt(item.count),
        total: parseFloat(item.total || 0)
      })),
      filters: {
        years: years ? years.split(',') : null,
        month: month || null
      }
    });
    
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
});

/**
 * GET /api/reports/dashboard
 * Get aggregated dashboard data for current month/quarter/year
 */
router.get('/dashboard', async (req, res) => {
  try {
    const { period = 'month', year, startDate: customStartDate, endDate: customEndDate } = req.query;
    
    // Calculate date ranges
    const now = new Date();
    let startDate, endDate;
    const targetYear = year ? parseInt(year) : now.getFullYear();
    
    if (period === 'custom' && customStartDate && customEndDate) {
      startDate = new Date(customStartDate);
      endDate = new Date(customEndDate);
      endDate.setHours(23, 59, 59, 999); // End of day
    } else if (period === 'year') {
      startDate = new Date(targetYear, 0, 1);
      endDate = new Date(targetYear, 11, 31, 23, 59, 59);
    } else if (period === 'quarter') {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(targetYear, currentQuarter * 3, 1);
      endDate = new Date(targetYear, (currentQuarter + 1) * 3, 0);
    } else {
      // Default to current month
      startDate = new Date(targetYear, now.getMonth(), 1);
      endDate = new Date(targetYear, now.getMonth() + 1, 0);
    }

    console.log(`Dashboard query for ${period} period:`, { startDate, endDate, targetYear });

    // Get total invoiced amount for period
    const totalInvoiced = await Invoice.sum('total', {
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        },
        status: {
          [Op.notIn]: ['Draft', 'Cancelled']
        }
      }
    });

    // Get total received using 'Paid' invoices within period
    const totalReceived = await Invoice.sum('total', {
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        },
        status: 'Paid'
      }
    });

    // Outstanding: sum of totals for non-cancelled, non-draft, non-paid (all time)
    const outstandingInvoices = await Invoice.findAll({
      where: {
        status: { [Op.in]: ['Sent', 'Overdue'] }
      },
      attributes: ['total']
    });
    const totalOutstanding = outstandingInvoices.reduce((sum, inv) => sum + parseFloat(inv.total || 0), 0);

    // Get invoice count by status for the period
    const invoiceStatusCounts = await Invoice.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      group: ['status']
    });

    // Get unique customer count for the period
    const uniqueCustomerCount = await Invoice.count({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        },
        status: {
          [Op.notIn]: ['Draft', 'Cancelled']
        }
      },
      distinct: true,
      col: 'customerId'
    });

    // Get top customers by invoice value for the period
    const topCustomers = await Invoice.findAll({
      attributes: [
        'customerId',
        [fn('SUM', col('total')), 'totalInvoiced'],
        [fn('COUNT', col('id')), 'invoiceCount']
      ],
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        },
        status: {
          [Op.notIn]: ['Draft', 'Cancelled']
        }
      },
      include: [{
        model: Customer,
        as: 'customer',
        attributes: ['name', 'email']
      }],
      group: ['customerId', 'customer.id', 'customer.name', 'customer.email'],
      order: [[fn('SUM', col('total')), 'DESC']],
      limit: 5
    });

    // Calculate growth (compare with previous period)
    let previousStartDate, previousEndDate;
    if (period === 'year') {
      previousStartDate = new Date(targetYear - 1, 0, 1);
      previousEndDate = new Date(targetYear - 1, 11, 31, 23, 59, 59);
    } else if (period === 'quarter') {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const prevQuarter = currentQuarter === 0 ? 3 : currentQuarter - 1;
      const prevYear = currentQuarter === 0 ? targetYear - 1 : targetYear;
      previousStartDate = new Date(prevYear, prevQuarter * 3, 1);
      previousEndDate = new Date(prevYear, (prevQuarter + 1) * 3, 0);
    } else {
      const prevMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const prevYear = now.getMonth() === 0 ? targetYear - 1 : targetYear;
      previousStartDate = new Date(prevYear, prevMonth, 1);
      previousEndDate = new Date(prevYear, prevMonth + 1, 0);
    }

    const previousInvoiced = await Invoice.sum('total', {
      where: {
        createdAt: {
          [Op.between]: [previousStartDate, previousEndDate]
        },
        status: {
          [Op.notIn]: ['Draft', 'Cancelled']
        }
      }
    }) || 0;

    const previousReceived = await Invoice.sum('total', {
      where: {
        createdAt: {
          [Op.between]: [previousStartDate, previousEndDate]
        },
        status: 'Paid'
      }
    }) || 0;

    const previousCustomerCount = await Invoice.count({
      where: {
        createdAt: {
          [Op.between]: [previousStartDate, previousEndDate]
        },
        status: {
          [Op.notIn]: ['Draft', 'Cancelled']
        }
      },
      distinct: true,
      col: 'customerId'
    }) || 0;

    // Calculate growth percentages
    const invoicedGrowth = previousInvoiced > 0 ? ((totalInvoiced - previousInvoiced) / previousInvoiced * 100) : 0;
    const receivedGrowth = previousReceived > 0 ? ((totalReceived - previousReceived) / previousReceived * 100) : 0;
    const customerGrowth = previousCustomerCount > 0 ? ((uniqueCustomerCount - previousCustomerCount) / previousCustomerCount * 100) : 0;

    res.json({
      period: {
        start: startDate,
        end: endDate,
        type: period,
        year: targetYear
      },
      totals: {
        invoiced: totalInvoiced || 0,
        received: totalReceived || 0,
        outstanding: Math.max(0, totalOutstanding)
      },
      growth: {
        invoiced: invoicedGrowth,
        received: receivedGrowth,
        customers: customerGrowth
      },
      invoiceStatusCounts: invoiceStatusCounts.map(item => ({
        status: item.status,
        count: parseInt(item.dataValues.count)
      })),
      customerCount: uniqueCustomerCount,
      topCustomers: topCustomers.map(item => ({
        customerId: item.customerId,
        name: item.customer?.name || 'Unknown',
        email: item.customer?.email || '',
        totalInvoiced: parseFloat(item.dataValues.totalInvoiced) || 0,
        invoiceCount: parseInt(item.dataValues.invoiceCount)
      }))
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

/**
 * GET /api/reports/monthly-data
 * Get monthly data for selected years
 */
router.get('/monthly-data', async (req, res) => {
  try {
    const { years, month } = req.query;
    let yearList;
    
    if (years) {
      if (typeof years === 'string') {
        yearList = years.split(',').map(y => parseInt(y.trim()));
      } else if (Array.isArray(years)) {
        yearList = years.map(y => parseInt(y));
      } else {
        yearList = [parseInt(years)];
      }
    } else {
      yearList = [new Date().getFullYear()];
    }
    
    console.log('Processing monthly data request for years:', yearList, 'month:', month);
    
    const monthlyData = {};
    
    // Initialize months for each year with zero values
    yearList.forEach(year => {
      monthlyData[year] = {};
      
      // If month filter is provided, only initialize that month
      if (month) {
        const monthNum = parseInt(month);
        const monthName = new Date(year, monthNum - 1).toLocaleString('default', { month: 'short' });
        monthlyData[year][monthNum] = {
          month: monthName,
          monthNumber: monthNum,
          year: year,
          revenue: 0,
          invoiceCount: 0,
          customerCount: 0,
          paymentCount: 0,
          averageInvoiceValue: 0
        };
      } else {
        // Initialize all 12 months
        for (let monthNum = 1; monthNum <= 12; monthNum++) {
          const monthName = new Date(year, monthNum - 1).toLocaleString('default', { month: 'short' });
          monthlyData[year][monthNum] = {
            month: monthName,
            monthNumber: monthNum,
            year: year,
            revenue: 0,
            invoiceCount: 0,
            customerCount: 0,
            paymentCount: 0,
            averageInvoiceValue: 0
          };
        }
      }
    });
    
    // Get actual data for each year and month
    for (const year of yearList) {
      // Build where clause for date filtering
      let dateWhere = {
        createdAt: {
          [Op.between]: [
            new Date(year, 0, 1),
            new Date(year, 11, 31, 23, 59, 59)
          ]
        }
      };
      
      // If month parameter is provided, filter to that specific month
      if (month) {
        const monthNum = parseInt(month);
        dateWhere = {
          createdAt: {
            [Op.between]: [
              new Date(year, monthNum - 1, 1),
              new Date(year, monthNum, 0, 23, 59, 59)
            ]
          }
        };
      }
      
      // Monthly revenue from invoices
      const monthlyRevenue = await Invoice.findAll({
        attributes: [
          [fn('EXTRACT', literal('MONTH FROM "created_at"')), 'month'],
          [fn('SUM', col('total')), 'revenue'],
          [fn('COUNT', col('id')), 'invoiceCount'],
          [fn('AVG', col('total')), 'averageValue']
        ],
        where: {
          ...dateWhere,
          status: {
            [Op.notIn]: ['Draft', 'Cancelled']
          }
        },
        group: [fn('EXTRACT', literal('MONTH FROM "created_at"'))],
        order: [[fn('EXTRACT', literal('MONTH FROM "created_at"')), 'ASC']]
      });
      
      // Monthly customer registrations
      const monthlyCustomers = await Customer.findAll({
        attributes: [
          [fn('EXTRACT', literal('MONTH FROM "created_at"')), 'month'],
          [fn('COUNT', col('id')), 'customerCount']
        ],
        where: dateWhere,
        group: [fn('EXTRACT', literal('MONTH FROM "created_at"'))],
        order: [[fn('EXTRACT', literal('MONTH FROM "created_at"')), 'ASC']]
      });
      
      // Approximate monthly payments via count of Paid invoices
      const monthlyPaidInvoices = await Invoice.findAll({
        attributes: [
          [fn('EXTRACT', literal('MONTH FROM "created_at"')), 'month'],
          [fn('COUNT', col('id')), 'paymentCount']
        ],
        where: {
          ...dateWhere,
          status: 'Paid'
        },
        group: [fn('EXTRACT', literal('MONTH FROM "created_at"'))],
        order: [[fn('EXTRACT', literal('MONTH FROM "created_at"')), 'ASC']]
      });
      
      // Fill monthly buckets
      monthlyRevenue.forEach(item => {
        const month = parseInt(item.dataValues.month);
        if (monthlyData[year][month]) {
          monthlyData[year][month].revenue = parseFloat(item.dataValues.revenue) || 0;
          monthlyData[year][month].invoiceCount = parseInt(item.dataValues.invoiceCount) || 0;
          monthlyData[year][month].averageInvoiceValue = parseFloat(item.dataValues.averageValue) || 0;
        }
      });
      
      monthlyCustomers.forEach(item => {
        const month = parseInt(item.dataValues.month);
        if (monthlyData[year][month]) {
          monthlyData[year][month].customerCount = parseInt(item.dataValues.customerCount) || 0;
        }
      });
      
      monthlyPaidInvoices.forEach(item => {
        const month = parseInt(item.dataValues.month);
        if (monthlyData[year][month]) {
          monthlyData[year][month].paymentCount = parseInt(item.dataValues.paymentCount) || 0;
        }
      });
    }
    
    console.log('Returning monthly data:', { 
      years: yearList, 
      month: month, 
      dataKeys: Object.keys(monthlyData),
      sampleData: monthlyData[yearList[0]] ? Object.keys(monthlyData[yearList[0]]) : 'none'
    });
    
    res.json({
      years: yearList,
      month: month,
      monthlyData: monthlyData
    });
    
  } catch (error) {
    console.error('Error fetching monthly data:', error);
    res.status(500).json({ error: 'Failed to fetch monthly data' });
  }
});

/**
 * GET /api/reports/aging
 * Get aging report data
 */
router.get('/aging', async (req, res) => {
  try {
    const now = new Date();
    const agingRanges = [
      { name: '0-30 days', days: 30 },
      { name: '31-60 days', days: 60 },
      { name: '61-90 days', days: 90 },
      { name: '90+ days', days: Infinity }
    ];

    const agingData = [];

    for (const range of agingRanges) {
      let whereClause = {};
      
      if (range.days === Infinity) {
        whereClause = {
          dueDate: {
            [Op.lt]: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          },
          status: { [Op.notIn]: ['Draft', 'Cancelled', 'Paid'] }
        };
      } else {
        const startDate = new Date(now.getTime() - range.days * 24 * 60 * 60 * 1000);
        const endDate = new Date(now.getTime() - (range.days - 30) * 24 * 60 * 60 * 1000);
        
        whereClause = {
          dueDate: {
            [Op.between]: [startDate, endDate]
          },
          status: { [Op.notIn]: ['Draft', 'Cancelled', 'Paid'] }
        };
      }

      const invoices = await Invoice.findAll({
        where: whereClause,
        include: [{
          model: Customer,
          as: 'customer',
          attributes: ['name', 'email']
        }]
      });

      const totalAmount = invoices.reduce((sum, invoice) => sum + parseFloat(invoice.total || 0), 0);

      agingData.push({
        range: range.name,
        invoiceCount: invoices.length,
        totalAmount: totalAmount,
        invoices: invoices.map(invoice => ({
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          customerName: invoice.customer?.name,
          dueDate: invoice.dueDate,
          total: invoice.total,
          status: invoice.status,
          outstandingAmount: parseFloat(invoice.total)
        }))
      });
    }

    res.json(agingData);

  } catch (error) {
    console.error('Error fetching aging report:', error);
    res.status(500).json({ error: 'Failed to fetch aging report' });
  }
});

/**
 * GET /api/reports/export/invoices
 * Export invoices to CSV
 */
router.get('/export/invoices', async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    let whereClause = {};
    if (startDate && endDate) {
      whereClause.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    if (status) {
      whereClause.status = status;
    }

    const invoices = await Invoice.findAll({
      where: whereClause,
      include: [{
        model: Customer,
        as: 'customer',
        attributes: ['name', 'email']
      }],
      order: [['createdAt', 'DESC']]
    });

    const csvData = invoices.map(invoice => {
      const isPaid = invoice.status === 'Paid';
      const totalPaid = isPaid ? parseFloat(invoice.total || 0) : 0;
      const outstanding = isPaid ? 0 : parseFloat(invoice.total || 0);
      
      return {
        'Invoice Number': invoice.invoiceNumber,
        'Customer Name': invoice.customer?.name,
        'Customer Email': invoice.customer?.email,
        'Status': invoice.status,
        'Due Date': invoice.dueDate,
        'Created Date': invoice.createdAt,
        'Subtotal': invoice.subtotal,
        'Tax': invoice.tax,
        'Total': invoice.total,
        'Total Paid': totalPaid,
        'Outstanding Amount': outstanding,
        'Notes': invoice.notes || ''
      };
    });

    const fields = [
      'Invoice Number', 'Customer Name', 'Customer Email', 'Status',
      'Due Date', 'Created Date', 'Subtotal', 'Tax', 'Total',
      'Total Paid', 'Outstanding Amount', 'Notes'
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(csvData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=invoices-${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);

  } catch (error) {
    console.error('Error exporting invoices:', error);
    res.status(500).json({ error: 'Failed to export invoices' });
  }
});

/**
 * GET /api/reports/export/customers
 * Export customers to CSV
 */
router.get('/export/customers', async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [{
        model: Invoice,
        as: 'invoices',
        attributes: ['id', 'total', 'status'],
        required: false
      }],
      order: [['name', 'ASC']]
    });

    const csvData = customers.map(customer => {
      const totalInvoiced = customer.invoices.reduce((sum, inv) => sum + parseFloat(inv.total || 0), 0);
      const invoiceCount = customer.invoices.length;
      const paidInvoices = customer.invoices.filter(inv => inv.status === 'Paid').length;
      
      return {
        'Customer ID': customer.id,
        'Name': customer.name,
        'Email': customer.email,
        'Phone': customer.phone || '',
        'Address': customer.address || '',
        'Total Invoiced': totalInvoiced,
        'Invoice Count': invoiceCount,
        'Paid Invoices': paidInvoices,
        'Created Date': customer.createdAt,
        'Notes': customer.notes || ''
      };
    });

    const fields = [
      'Customer ID', 'Name', 'Email', 'Phone', 'Address',
      'Total Invoiced', 'Invoice Count', 'Paid Invoices', 'Created Date', 'Notes'
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(csvData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=customers-${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);

  } catch (error) {
    console.error('Error exporting customers:', error);
    res.status(500).json({ error: 'Failed to export customers' });
  }
});

/**
 * GET /api/reports/export/payments
 * Export payments to CSV
 */
router.get('/export/payments', async (req, res) => {
  try {
    // Payments export not available without payments table in this demo
    res.status(200).json([]);
  } catch (error) {
    console.error('Error exporting payments:', error);
    res.status(500).json({ error: 'Failed to export payments' });
  }
});

/**
 * GET /api/reports/daily-data
 * Get daily revenue and customer data for a specific month
 */
router.get('/daily-data', async (req, res) => {
  try {
    const { year, month } = req.query;
    
    if (!year || !month) {
      return res.status(400).json({ error: 'Year and month parameters are required' });
    }
    
    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    
    if (monthNum < 1 || monthNum > 12) {
      return res.status(400).json({ error: 'Invalid month value' });
    }
    
    // Get the number of days in the month
    const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
    
    // Get daily revenue from invoices
    const dailyRevenue = await Invoice.findAll({
      attributes: [
        [fn('EXTRACT', literal('DAY FROM "created_at"')), 'day'],
        [fn('SUM', col('total')), 'revenue'],
        [fn('COUNT', col('id')), 'invoiceCount']
      ],
      where: {
        createdAt: {
          [Op.between]: [
            new Date(yearNum, monthNum - 1, 1),
            new Date(yearNum, monthNum, 0, 23, 59, 59)
          ]
        },
        status: {
          [Op.notIn]: ['Draft', 'Cancelled']
        }
      },
      group: [fn('EXTRACT', literal('DAY FROM "created_at"'))],
      order: [[fn('EXTRACT', literal('DAY FROM "created_at"')), 'ASC']],
      raw: true
    });
    
    // Get daily customer registrations
    const dailyCustomers = await Customer.findAll({
      attributes: [
        [fn('EXTRACT', literal('DAY FROM "created_at"')), 'day'],
        [fn('COUNT', col('id')), 'customerCount']
      ],
      where: {
        createdAt: {
          [Op.between]: [
            new Date(yearNum, monthNum - 1, 1),
            new Date(yearNum, monthNum, 0, 23, 59, 59)
          ]
        }
      },
      group: [fn('EXTRACT', literal('DAY FROM "created_at"'))],
      order: [[fn('EXTRACT', literal('DAY FROM "created_at"')), 'ASC']],
      raw: true
    });
    
    // Create a map for quick lookup
    const revenueMap = {};
    dailyRevenue.forEach(item => {
      revenueMap[item.day] = {
        revenue: parseFloat(item.revenue) || 0,
        invoiceCount: parseInt(item.invoiceCount) || 0
      };
    });
    
    const customerMap = {};
    dailyCustomers.forEach(item => {
      customerMap[item.day] = parseInt(item.customerCount) || 0;
    });
    
    // Initialize all days with zero values
    const dailyData = {};
    for (let day = 1; day <= daysInMonth; day++) {
      dailyData[day] = {
        day: day,
        date: new Date(yearNum, monthNum - 1, day).toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        }),
        revenue: revenueMap[day]?.revenue || 0,
        invoiceCount: revenueMap[day]?.invoiceCount || 0,
        customerCount: customerMap[day] || 0
      };
    }
    
    console.log('Returning daily data:', { 
      year: yearNum, 
      month: monthNum, 
      daysInMonth,
      dataKeys: Object.keys(dailyData),
      sampleData: dailyData[1]
    });
    
    res.json({
      year: yearNum,
      month: monthNum,
      monthName: new Date(yearNum, monthNum - 1).toLocaleString('default', { month: 'long' }),
      daysInMonth: daysInMonth,
      dailyData: dailyData
    });
    
  } catch (error) {
    console.error('Error fetching daily data:', error);
    res.status(500).json({ error: 'Failed to fetch daily data' });
  }
});

module.exports = router;
