import Stripe from 'stripe';
import StripeConnectAccount from '../models/StripeConnectAccount';
import ConnectedPayment from '../models/ConnectedPayment';
import Invoice from '../models/Invoice';
import Customer from '../models/Customer';
import { EmailService } from './EmailService';

interface ConnectAccountData {
  country: string;
  email: string;
  businessType: 'individual' | 'company';
  businessName?: string;
  firstName?: string;
  lastName?: string;
}

interface CurrencyMapping {
  [key: string]: string;
}

class StripeConnectService {
  private static stripe: Stripe;
  private static currencyMapping: CurrencyMapping = {
    'US': 'usd',
    'CA': 'cad',
    'GB': 'gbp',
    'AU': 'aud',
    'DE': 'eur',
    'FR': 'eur',
    'ES': 'eur',
    'IT': 'eur',
    'NL': 'eur',
    'BE': 'eur',
    'AT': 'eur',
    'PT': 'eur',
    'IE': 'eur',
    'FI': 'eur',
    'DK': 'dkk',
    'NO': 'nok',
    'SE': 'sek',
    'JP': 'jpy',
    'MX': 'mxn',
    'BR': 'brl',
    'IN': 'inr',
    'CN': 'cny',
    'SG': 'sgd',
    'HK': 'hkd',
    'KR': 'krw',
    'NZ': 'nzd',
    'CH': 'chf'
  };

  static initialize(): void {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is required for Stripe Connect functionality');
    }

    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16'
    });
  }

  /**
   * Get currency for a country code
   */
  private static getCurrencyForCountry(countryCode: string): string {
    return this.currencyMapping[countryCode] || 'usd';
  }

  /**
   * Map Stripe account status to our internal status
   */
  private static mapStripeAccountStatus(stripeAccount: Stripe.Account): 'pending' | 'active' | 'restricted' | 'rejected' | 'inactive' {
    if (stripeAccount.charges_enabled && stripeAccount.payouts_enabled) {
      return 'active';
    } else if (stripeAccount.requirements?.currently_due?.length === 0 && stripeAccount.details_submitted) {
      return 'pending';
    } else if (stripeAccount.requirements?.disabled_reason) {
      return 'rejected';
    } else if (!stripeAccount.charges_enabled || !stripeAccount.payouts_enabled) {
      return 'restricted';
    } else {
      return 'inactive';
    }
  }

  // Account Creation & Onboarding

  /**
   * Create a new Stripe Connect account
   */
  static async createConnectAccount(userId: number, accountData: ConnectAccountData): Promise<StripeConnectAccount> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      // Create Stripe Express account
      const stripeAccount = await this.stripe.accounts.create({
        type: 'express',
        country: accountData.country,
        email: accountData.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true }
        },
        business_type: accountData.businessType,
        company: accountData.businessType === 'company' ? {
          name: accountData.businessName
        } : undefined,
        individual: accountData.businessType === 'individual' ? {
          email: accountData.email,
          first_name: accountData.firstName,
          last_name: accountData.lastName
        } : undefined
      });

      // Save to database
      const connectAccount = await StripeConnectAccount.create({
        userId,
        stripeAccountId: stripeAccount.id,
        accountType: 'express',
        status: this.mapStripeAccountStatus(stripeAccount),
        country: accountData.country,
        currency: this.getCurrencyForCountry(accountData.country),
        chargesEnabled: stripeAccount.charges_enabled,
        payoutsEnabled: stripeAccount.payouts_enabled,
        detailsSubmitted: stripeAccount.details_submitted,
        platformFeePercentage: 2.5, // Default 2.5% platform fee
        platformFeeFixed: 30, // Default $0.30 platform fee
        businessName: accountData.businessName,
        businessType: accountData.businessType
      });

      return connectAccount;
    } catch (error) {
      console.error('Error creating Connect account:', error);
      throw new Error(`Failed to create Stripe Connect account: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create onboarding link for user to complete setup
   */
  static async createOnboardingLink(userId: number): Promise<string> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      const connectAccount = await StripeConnectAccount.findOne({ where: { userId } });
      if (!connectAccount) {
        throw new Error('No Connect account found for user');
      }

      const accountLink = await this.stripe.accountLinks.create({
        account: connectAccount.stripeAccountId,
        refresh_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/connect/reauth`,
        return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/connect/success`,
        type: 'account_onboarding'
      });

      await connectAccount.update({ onboardingUrl: accountLink.url });

      return accountLink.url;
    } catch (error) {
      console.error('Error creating onboarding link:', error);
      throw new Error(`Failed to create onboarding link: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Payment Processing with Connect

  /**
   * Create a payment intent for connected account
   */
  static async createConnectedPaymentIntent(
    invoiceId: number,
    amount: number,
    currency: string,
    connectAccountId: string
  ): Promise<Stripe.PaymentIntent> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      const connectAccount = await StripeConnectAccount.findOne({
        where: { stripeAccountId: connectAccountId }
      });

      if (!connectAccount) {
        throw new Error('Connect account not found');
      }

      // Calculate platform fee
      const platformFee = Math.round(
        (amount * connectAccount.platformFeePercentage / 100) + connectAccount.platformFeeFixed
      );

      // Create payment intent on connected account
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        application_fee_amount: platformFee, // Your platform revenue
        metadata: {
          invoiceId: invoiceId.toString(),
          userId: connectAccount.userId.toString(),
          platformFee: platformFee.toString()
        }
      }, {
        stripeAccount: connectAccountId // This is the key for Connect
      });

      return paymentIntent;
    } catch (error) {
      console.error('Error creating connected payment intent:', error);
      throw new Error(`Failed to create payment intent: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Account Management

  /**
   * Sync connected account details from Stripe
   */
  static async syncConnectAccount(userId: number): Promise<StripeConnectAccount> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      const connectAccount = await StripeConnectAccount.findOne({ where: { userId } });
      if (!connectAccount) {
        throw new Error('No Connect account found for user');
      }

      // Fetch latest account details from Stripe
      const stripeAccount = await this.stripe.accounts.retrieve(connectAccount.stripeAccountId);

      // Update local record
      await connectAccount.update({
        status: this.mapStripeAccountStatus(stripeAccount),
        chargesEnabled: stripeAccount.charges_enabled,
        payoutsEnabled: stripeAccount.payouts_enabled,
        detailsSubmitted: stripeAccount.details_submitted,
        requiresAction: stripeAccount.requirements?.currently_due?.length > 0,
        requiresActionFields: stripeAccount.requirements?.currently_due,
        businessName: stripeAccount.business_profile?.name,
        capabilities: stripeAccount.capabilities,
        lastSyncAt: new Date()
      });

      return connectAccount;
    } catch (error) {
      console.error('Error syncing Connect account:', error);
      throw new Error(`Failed to sync account: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create dashboard link for user to manage their account
   */
  static async createDashboardLink(userId: number): Promise<string> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      const connectAccount = await StripeConnectAccount.findOne({ where: { userId } });
      if (!connectAccount) {
        throw new Error('No Connect account found for user');
      }

      const loginLink = await this.stripe.accounts.createLoginLink(connectAccount.stripeAccountId);
      return loginLink.url;
    } catch (error) {
      console.error('Error creating dashboard link:', error);
      throw new Error(`Failed to create dashboard link: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Webhook Handling for Connect Events

  /**
   * Handle Stripe Connect webhook events
   */
  static async handleConnectWebhook(event: Stripe.Event): Promise<void> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      const account = event.account; // Connected account ID

      switch (event.type) {
        case 'account.updated':
          await this.handleAccountUpdated(event.data.object as Stripe.Account);
          break;

        case 'payment_intent.succeeded':
          await this.handleConnectedPaymentSucceeded(
            event.data.object as Stripe.PaymentIntent,
            account
          );
          break;

        case 'payment_intent.payment_failed':
          await this.handleConnectedPaymentFailed(
            event.data.object as Stripe.PaymentIntent,
            account
          );
          break;

        case 'payout.created':
          await this.handlePayoutCreated(event.data.object as Stripe.Payout, account);
          break;

        case 'transfer.created':
          await this.handleTransferCreated(event.data.object as Stripe.Transfer, account);
          break;

        default:
          console.log(`Unhandled Connect event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Error handling Connect webhook:', error);
      throw error;
    }
  }

  private static async handleAccountUpdated(stripeAccount: Stripe.Account): Promise<void> {
    try {
      const connectAccount = await StripeConnectAccount.findOne({
        where: { stripeAccountId: stripeAccount.id }
      });

      if (!connectAccount) {
        console.warn(`No local record found for Stripe account ${stripeAccount.id}`);
        return;
      }

      await connectAccount.update({
        status: this.mapStripeAccountStatus(stripeAccount),
        chargesEnabled: stripeAccount.charges_enabled,
        payoutsEnabled: stripeAccount.payouts_enabled,
        detailsSubmitted: stripeAccount.details_submitted,
        requiresAction: stripeAccount.requirements?.currently_due?.length > 0,
        requiresActionFields: stripeAccount.requirements?.currently_due,
        businessName: stripeAccount.business_profile?.name,
        capabilities: stripeAccount.capabilities,
        lastSyncAt: new Date()
      });

      console.log(`Updated Connect account ${stripeAccount.id} for user ${connectAccount.userId}`);
    } catch (error) {
      console.error('Error handling account updated:', error);
    }
  }

  private static async handleConnectedPaymentSucceeded(
    paymentIntent: Stripe.PaymentIntent,
    stripeAccountId: string
  ): Promise<void> {
    try {
      const connectAccount = await StripeConnectAccount.findOne({
        where: { stripeAccountId }
      });

      if (!connectAccount) {
        console.warn(`No local record found for Stripe account ${stripeAccountId}`);
        return;
      }

      const invoiceId = parseInt(paymentIntent.metadata.invoiceId);
      const platformFee = parseInt(paymentIntent.metadata.platformFee);

      // Create payment record
      await ConnectedPayment.create({
        invoiceId,
        userId: connectAccount.userId,
        stripeConnectAccountId: connectAccount.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        stripePaymentIntentId: paymentIntent.id,
        stripeChargeId: paymentIntent.charges.data?.[0]?.id,
        platformFeeAmount: platformFee,
        userReceiveAmount: paymentIntent.amount - platformFee,
        status: 'succeeded',
        paymentMethod: 'card',
        paymentDate: new Date()
      });

      // Update invoice status
      await Invoice.update(
        {
          status: 'paid',
          paidDate: new Date(),
          amountPaid: paymentIntent.amount / 100, // Convert from cents
          paymentStatus: 'paid'
        },
        { where: { id: invoiceId } }
      );

      // Send payment confirmation email
      try {
        await EmailService.sendPaymentConfirmation(invoiceId);
      } catch (emailError) {
        console.error('Error sending payment confirmation email:', emailError);
      }

      console.log(`Processed successful payment for invoice ${invoiceId}`);
    } catch (error) {
      console.error('Error handling connected payment succeeded:', error);
    }
  }

  private static async handleConnectedPaymentFailed(
    paymentIntent: Stripe.PaymentIntent,
    stripeAccountId: string
  ): Promise<void> {
    try {
      const connectAccount = await StripeConnectAccount.findOne({
        where: { stripeAccountId }
      });

      if (!connectAccount) {
        console.warn(`No local record found for Stripe account ${stripeAccountId}`);
        return;
      }

      const invoiceId = parseInt(paymentIntent.metadata.invoiceId);

      // Create failed payment record
      await ConnectedPayment.create({
        invoiceId,
        userId: connectAccount.userId,
        stripeConnectAccountId: connectAccount.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        stripePaymentIntentId: paymentIntent.id,
        platformFeeAmount: 0,
        userReceiveAmount: 0,
        status: 'failed',
        paymentMethod: 'card',
        paymentDate: new Date(),
        failureCode: paymentIntent.last_payment_error?.code,
        failureMessage: paymentIntent.last_payment_error?.message
      });

      console.log(`Processed failed payment for invoice ${invoiceId}`);
    } catch (error) {
      console.error('Error handling connected payment failed:', error);
    }
  }

  private static async handlePayoutCreated(
    payout: Stripe.Payout,
    stripeAccountId: string
  ): Promise<void> {
    try {
      console.log(`Payout created for account ${stripeAccountId}: ${payout.amount} ${payout.currency}`);
      // You can add additional logic here if needed
    } catch (error) {
      console.error('Error handling payout created:', error);
    }
  }

  private static async handleTransferCreated(
    transfer: Stripe.Transfer,
    stripeAccountId: string
  ): Promise<void> {
    try {
      console.log(`Transfer created for account ${stripeAccountId}: ${transfer.amount} ${transfer.currency}`);

      // Update connected payment with transfer information
      const connectedPayment = await ConnectedPayment.findOne({
        where: { stripeChargeId: transfer.source_transaction }
      });

      if (connectedPayment) {
        await connectedPayment.update({
          stripeTransferId: transfer.id,
          transferDate: new Date()
        });
      }
    } catch (error) {
      console.error('Error handling transfer created:', error);
    }
  }

  /**
   * Process a refund for a connected payment
   */
  static async processRefund(
    connectedPaymentId: number,
    refundAmount: number,
    reason?: string
  ): Promise<{ success: boolean; message: string; refundAmount: number }> {
    try {
      if (!this.stripe) {
        this.initialize();
      }

      const connectedPayment = await ConnectedPayment.findByPk(connectedPaymentId);
      if (!connectedPayment) {
        return { success: false, message: 'Payment not found', refundAmount: 0 };
      }

      if (!connectedPayment.stripePaymentIntentId) {
        return { success: false, message: 'No Stripe payment intent found', refundAmount: 0 };
      }

      const connectAccount = await StripeConnectAccount.findByPk(connectedPayment.stripeConnectAccountId);
      if (!connectAccount) {
        return { success: false, message: 'Connect account not found', refundAmount: 0 };
      }

      // Create refund
      const refund = await this.stripe.refunds.create({
        payment_intent: connectedPayment.stripePaymentIntentId,
        amount: refundAmount,
        reason: reason as Stripe.RefundCreateParams.Reason || 'requested_by_customer'
      }, {
        stripeAccount: connectAccount.stripeAccountId
      });

      // Update payment record
      await connectedPayment.update({
        refundedAmount: connectedPayment.refundedAmount + refundAmount,
        refundReason: reason,
        status: connectedPayment.refundedAmount + refundAmount >= connectedPayment.amount ? 'refunded' : 'succeeded'
      });

      return {
        success: true,
        message: `Refund of $${(refundAmount / 100).toFixed(2)} processed successfully`,
        refundAmount
      };
    } catch (error) {
      console.error('Error processing refund:', error);
      return {
        success: false,
        message: `Refund failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        refundAmount: 0
      };
    }
  }
}

export default StripeConnectService;
