const express = require('express');
const router = express.Router();
const { Invoice, Payment, Customer } = require('../models');
const { Op } = require('sequelize');

// Get all notifications for the current user
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.id || 1; // Fallback to user 1 for development
    
    const notifications = [];
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // 1. Payment notifications (last 7 days)
    const recentPayments = await Payment.findAll({
      where: {
        userId: userId,
        createdAt: {
          [Op.gte]: oneWeekAgo
        }
      },
      include: [
        {
          model: Invoice,
          include: [
            {
              model: Customer,
              attributes: ['name', 'company']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    recentPayments.forEach(payment => {
      notifications.push({
        id: `payment_${payment.id}`,
        type: 'payment_received',
        title: 'Payment Received',
        message: `Invoice #${payment.Invoice?.invoiceNumber || 'N/A'} has been paid by ${payment.Invoice?.Customer?.name || payment.Invoice?.Customer?.company || 'Customer'}`,
        timestamp: payment.createdAt,
        icon: '💰',
        urgent: false,
        read: false,
        amount: payment.amount
      });
    });

    // 2. Upcoming invoices (due in 1 week)
    const upcomingInvoices = await Invoice.findAll({
      where: {
        userId: userId,
        status: 'sent',
        dueDate: {
          [Op.between]: [now, oneWeekFromNow]
        }
      },
      include: [
        {
          model: Customer,
          attributes: ['name', 'company']
        }
      ],
      order: [['dueDate', 'ASC']]
    });

    upcomingInvoices.forEach(invoice => {
      const daysUntilDue = Math.ceil((invoice.dueDate - now) / (1000 * 60 * 60 * 24));
      notifications.push({
        id: `upcoming_${invoice.id}`,
        type: 'invoice_due_soon',
        title: 'Invoice Due Soon',
        message: `Invoice #${invoice.invoiceNumber} is due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}`,
        timestamp: new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000), // Random time in last 24h
        icon: '⏰',
        urgent: daysUntilDue <= 2,
        read: false,
        dueDate: invoice.dueDate
      });
    });

    // 3. Overdue invoices
    const overdueInvoices = await Invoice.findAll({
      where: {
        userId: userId,
        status: 'sent',
        dueDate: {
          [Op.lt]: now
        }
      },
      include: [
        {
          model: Customer,
          attributes: ['name', 'company']
        }
      ],
      order: [['dueDate', 'ASC']]
    });

    overdueInvoices.forEach(invoice => {
      const daysOverdue = Math.ceil((now - invoice.dueDate) / (1000 * 60 * 60 * 24));
      notifications.push({
        id: `overdue_${invoice.id}`,
        type: 'invoice_overdue',
        title: 'Overdue Invoice',
        message: `Invoice #${invoice.invoiceNumber} is ${daysOverdue} day${daysOverdue !== 1 ? 's' : ''} overdue`,
        timestamp: new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000), // Random time in last 24h
        icon: '⚠️',
        urgent: true,
        read: false,
        overdueDays: daysOverdue
      });
    });

    // Sort notifications by timestamp (newest first)
    notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      notifications: notifications
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notifications'
    });
  }
});

// Mark notification as read
router.post('/:id/read', async (req, res) => {
  try {
    // In a real implementation, you would store read status in the database
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark notification as read'
    });
  }
});

// Mark all notifications as read
router.post('/mark-all-read', async (req, res) => {
  try {
    // In a real implementation, you would update the database
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark all notifications as read'
    });
  }
});

module.exports = router;
