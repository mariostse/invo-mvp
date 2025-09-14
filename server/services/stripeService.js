let stripe = null;

// Initialize Stripe only if API key is available
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
} else {
  console.warn('⚠️  STRIPE_SECRET_KEY not configured. Stripe payments will not work.');
}

const { Invoice, Payment, Customer } = require('../models');
const { Op } = require('sequelize');

class StripeService {
  constructor() {
    if (!process.env.STRIPE_SECRET_KEY) {
      console.warn('⚠️  STRIPE_SECRET_KEY not configured. Stripe payments will not work.');
    }
  }

  /**
   * Create a Stripe checkout session for an invoice
   */
  async createCheckoutSession(invoiceId, successUrl, cancelUrl) {
    try {
      if (!stripe) {
        throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY in your environment variables.');
      }
      
      const invoice = await Invoice.findByPk(invoiceId, {
        include: [
          { model: Customer, as: 'customer' },
          { model: Payment, as: 'payments' }
        ]
      });

      if (!invoice) {
        throw new Error('Invoice not found');
      }

      if (invoice.status === 'Paid') {
        throw new Error('Invoice is already paid');
      }

      // Calculate amount due (invoice total minus payments)
      const totalPaid = invoice.payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0);
      
      const amountDue = parseFloat(invoice.total) - totalPaid;

      if (amountDue <= 0) {
        throw new Error('No amount due on this invoice');
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'gbp',
              product_data: {
                name: `Invoice #${invoice.invoiceNumber}`,
                description: `Payment for invoice #${invoice.invoiceNumber}`,
              },
              unit_amount: Math.round(amountDue * 100), // Convert to cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          invoiceId: invoiceId,
          customerId: invoice.customerId,
          invoiceNumber: invoice.invoiceNumber
        },
        customer_email: invoice.customer.email,
        billing_address_collection: 'required',
        invoice_creation: {
          enabled: true,
          invoice_data: {
            description: `Payment for invoice #${invoice.invoiceNumber}`,
            metadata: {
              invoiceId: invoiceId
            }
          }
        }
      });

      // Create pending payment record
      await Payment.create({
        invoiceId: invoiceId,
        customerId: invoice.customerId,
        amount: amountDue,
        paymentDate: new Date(),
        paymentMethod: 'stripe',
        stripeSessionId: session.id,
        status: 'pending',
        notes: 'Stripe checkout session created'
      });

      return {
        sessionId: session.id,
        sessionUrl: session.url,
        amountDue: amountDue
      };
    } catch (error) {
      console.error('Error creating Stripe session:', error);
      throw error;
    }
  }

  /**
   * Handle Stripe webhook events
   */
  async handleWebhook(event) {
    try {
      if (!stripe) {
        throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY in your environment variables.');
      }
      
      switch (event.type) {
        case 'checkout.session.completed':
          await this.handleCheckoutCompleted(event.data.object);
          break;
        
        case 'payment_intent.succeeded':
          await this.handlePaymentSucceeded(event.data.object);
          break;
        
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailed(event.data.object);
          break;
        
        case 'charge.refunded':
          await this.handleRefund(event.data.object);
          break;
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Error handling webhook:', error);
      throw error;
    }
  }

  /**
   * Handle successful checkout completion
   */
  async handleCheckoutCompleted(session) {
    const { invoiceId, customerId } = session.metadata;
    
    // Update payment record
    const payment = await Payment.findOne({
      where: { stripeSessionId: session.id }
    });

    if (payment) {
      await payment.update({
        status: 'completed',
        stripePaymentIntentId: session.payment_intent,
        notes: 'Payment completed via Stripe'
      });
    }

    // Update invoice status if fully paid
    await this.updateInvoiceStatus(invoiceId);
  }

  /**
   * Handle successful payment
   */
  async handlePaymentSucceeded(paymentIntent) {
    const payment = await Payment.findOne({
      where: { stripePaymentIntentId: paymentIntent.id }
    });

    if (payment) {
      await payment.update({
        status: 'completed',
        notes: 'Payment confirmed via Stripe webhook'
      });

      await this.updateInvoiceStatus(payment.invoiceId);
    }
  }

  /**
   * Handle failed payment
   */
  async handlePaymentFailed(paymentIntent) {
    const payment = await Payment.findOne({
      where: { stripePaymentIntentId: paymentIntent.id }
    });

    if (payment) {
      await payment.update({
        status: 'failed',
        notes: `Payment failed: ${paymentIntent.last_payment_error?.message || 'Unknown error'}`
      });
    }
  }

  /**
   * Handle refund
   */
  async handleRefund(charge) {
    const payment = await Payment.findOne({
      where: { stripePaymentIntentId: charge.payment_intent }
    });

    if (payment) {
      await payment.update({
        status: 'refunded',
        notes: `Refunded: ${charge.reason || 'No reason provided'}`
      });

      await this.updateInvoiceStatus(payment.invoiceId);
    }
  }

  /**
   * Update invoice status based on payment status
   */
  async updateInvoiceStatus(invoiceId) {
    const invoice = await Invoice.findByPk(invoiceId, {
      include: [{ model: Payment, as: 'payments' }]
    });

    if (!invoice) return;

    const totalPaid = invoice.payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + parseFloat(p.amount), 0);
    
    const totalAmount = parseFloat(invoice.total);
    const outstandingBalance = totalAmount - totalPaid;

    let newStatus = invoice.status;
    
    if (outstandingBalance <= 0) {
      newStatus = 'Paid';
    } else if (outstandingBalance < totalAmount) {
      newStatus = 'Partially Paid';
    } else if (invoice.status === 'Paid' && outstandingBalance > 0) {
      newStatus = 'Partially Paid';
    }

    if (newStatus !== invoice.status) {
      await invoice.update({ status: newStatus });
    }
  }

  /**
   * Get payment methods for a customer
   */
  async getCustomerPaymentMethods(customerId) {
    try {
      if (!stripe) {
        throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY in your environment variables.');
      }
      
      const customer = await Customer.findByPk(customerId);
      if (!customer.stripeCustomerId) {
        return [];
      }

      const paymentMethods = await stripe.paymentMethods.list({
        customer: customer.stripeCustomerId,
        type: 'card'
      });

      return paymentMethods.data;
    } catch (error) {
      console.error('Error getting customer payment methods:', error);
      return [];
    }
  }

  /**
   * Create a customer in Stripe
   */
  async createStripeCustomer(customerData) {
    try {
      if (!stripe) {
        throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY in your environment variables.');
      }
      
      const customer = await stripe.customers.create({
        email: customerData.email,
        name: customerData.name,
        phone: customerData.phone,
        address: customerData.address ? {
          line1: customerData.address.street,
          city: customerData.address.city,
          state: customerData.address.state,
          postal_code: customerData.address.zipCode,
          country: customerData.address.country || 'US'
        } : undefined
      });

      return customer;
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw error;
    }
  }
}

module.exports = new StripeService();
