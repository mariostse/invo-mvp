import express from 'express';
import StripeConnectService from '../services/StripeConnectService';
import StripeConnectAccount from '../models/StripeConnectAccount';
import ConnectedPayment from '../models/ConnectedPayment';
import Invoice from '../models/Invoice';
import Customer from '../models/Customer';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Connect Account Management
router.post('/connect/create', async (req, res) => {
  try {
    const { country, email, businessType, businessName, firstName, lastName } = req.body;

    if (!country || !email || !businessType) {
      return res.status(400).json({
        success: false,
        error: 'Country, email, and business type are required'
      });
    }

    const connectAccount = await StripeConnectService.createConnectAccount(req.user.id, {
      country,
      email,
      businessType,
      businessName,
      firstName,
      lastName
    });

    res.json({
      success: true,
      data: connectAccount
    });
  } catch (error) {
    console.error('Error creating connect account:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create connect account'
    });
  }
});

router.get('/connect/onboarding-link', async (req, res) => {
  try {
    const onboardingUrl = await StripeConnectService.createOnboardingLink(req.user.id);

    res.json({
      success: true,
      data: { onboardingUrl }
    });
  } catch (error) {
    console.error('Error creating onboarding link:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create onboarding link'
    });
  }
});

router.get('/connect/dashboard-link', async (req, res) => {
  try {
    const dashboardUrl = await StripeConnectService.createDashboardLink(req.user.id);

    res.json({
      success: true,
      data: { dashboardUrl }
    });
  } catch (error) {
    console.error('Error creating dashboard link:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create dashboard link'
    });
  }
});

router.get('/connect/account', async (req, res) => {
  try {
    const connectAccount = await StripeConnectAccount.findOne({
      where: { userId: req.user.id }
    });

    if (!connectAccount) {
      return res.json({
        success: true,
        data: null
      });
    }

    // Sync with Stripe for latest status
    const updatedAccount = await StripeConnectService.syncConnectAccount(req.user.id);

    res.json({
      success: true,
      data: updatedAccount
    });
  } catch (error) {
    console.error('Error getting connect account:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get connect account'
    });
  }
});

// Connected Payments
router.post('/invoices/:id/connected-payment-intent', async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [Customer]
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }

    const connectAccount = await StripeConnectAccount.findOne({
      where: { userId: req.user.id }
    });

    if (!connectAccount || !connectAccount.chargesEnabled) {
      return res.status(400).json({
        success: false,
        error: 'Stripe Connect account not ready for payments'
      });
    }

    const paymentIntent = await StripeConnectService.createConnectedPaymentIntent(
      invoice.id,
      Math.round(invoice.amountDue * 100), // Convert to cents
      invoice.currency,
      connectAccount.stripeAccountId
    );

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        stripeAccountId: connectAccount.stripeAccountId,
        platformFee: paymentIntent.application_fee_amount
      }
    });
  } catch (error) {
    console.error('Error creating connected payment intent:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create payment intent'
    });
  }
});

// Payment Management
router.get('/payments', async (req, res) => {
  try {
    const connectAccount = await StripeConnectAccount.findOne({
      where: { userId: req.user.id }
    });

    if (!connectAccount) {
      return res.json({
        success: true,
        data: []
      });
    }

    const payments = await ConnectedPayment.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Invoice,
          as: 'invoice',
          include: [{ model: Customer, as: 'customer' }]
        }
      ],
      order: [['paymentDate', 'DESC']]
    });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    console.error('Error getting payments:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get payments'
    });
  }
});

router.get('/payments/:id', async (req, res) => {
  try {
    const payment = await ConnectedPayment.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: [
        {
          model: Invoice,
          as: 'invoice',
          include: [{ model: Customer, as: 'customer' }]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Error getting payment:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get payment'
    });
  }
});

// Refund processing
router.post('/payments/:id/refund', async (req, res) => {
  try {
    const { amount, reason } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid refund amount is required'
      });
    }

    const result = await StripeConnectService.processRefund(
      parseInt(req.params.id),
      amount,
      reason
    );

    if (result.success) {
      res.json({
        success: true,
        data: result
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to process refund'
    });
  }
});

// Account statistics
router.get('/connect/stats', async (req, res) => {
  try {
    const connectAccount = await StripeConnectAccount.findOne({
      where: { userId: req.user.id }
    });

    if (!connectAccount) {
      return res.json({
        success: true,
        data: {
          account: null,
          payments: {
            total: 0,
            succeeded: 0,
            failed: 0,
            refunded: 0,
            totalAmount: 0,
            platformFees: 0,
            userReceived: 0
          }
        }
      });
    }

    const payments = await ConnectedPayment.findAll({
      where: { userId: req.user.id }
    });

    const stats = {
      account: connectAccount.getStatusSummary(),
      payments: {
        total: payments.length,
        succeeded: payments.filter(p => p.status === 'succeeded').length,
        failed: payments.filter(p => p.status === 'failed').length,
        refunded: payments.filter(p => p.status === 'refunded').length,
        totalAmount: payments.reduce((sum, p) => sum + p.getAmountInDollars(), 0),
        platformFees: payments.reduce((sum, p) => sum + p.getPlatformFeeInDollars(), 0),
        userReceived: payments.reduce((sum, p) => sum + p.getUserReceiveAmountInDollars(), 0)
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get stats'
    });
  }
});

export default router;
