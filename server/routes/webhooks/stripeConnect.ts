import express from 'express';
import StripeConnectService from '../../services/StripeConnectService';
import Stripe from 'stripe';

const router = express.Router();

// Webhook endpoint for Stripe Connect events
router.post('/stripe-connect', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const endpointSecret = process.env.STRIPE_CONNECT_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (!endpointSecret) {
      console.error('STRIPE_CONNECT_WEBHOOK_SECRET is not configured');
      return res.status(500).send('Webhook configuration error');
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2023-10-16'
    });

    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send('Webhook signature verification failed');
  }

  try {
    // Handle the event
    await StripeConnectService.handleConnectWebhook(event);

    res.status(200).send('Webhook handled successfully');
  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).send('Webhook processing failed');
  }
});

// Health check endpoint for webhooks
router.get('/stripe-connect/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'stripe-connect-webhook',
    timestamp: new Date().toISOString()
  });
});

export default router;
