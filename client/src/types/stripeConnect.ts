// Stripe Connect types for the client application

export type AccountType = 'express' | 'standard' | 'custom';
export type AccountStatus = 'pending' | 'active' | 'restricted' | 'rejected' | 'inactive';
export type BusinessType = 'individual' | 'company' | 'non_profit' | 'government_entity';
export type VerificationStatus = 'pending' | 'verified' | 'requires_action';
export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
export type PaymentMethod = 'card' | 'ach' | 'bank_transfer';

export interface StripeConnectAccountAttributes {
  id: number;
  userId: number;

  // Stripe Connect Details
  stripeAccountId: string;
  accountType: AccountType;

  // Account Status
  status: AccountStatus;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;

  // Business Information (cached from Stripe)
  businessName?: string;
  businessType?: BusinessType;
  country: string;
  currency: string;

  // Verification Status
  requiresAction: boolean;
  requiresActionFields?: string[];
  verificationStatus: VerificationStatus;

  // Capabilities
  capabilities: {
    card_payments?: 'active' | 'inactive' | 'pending';
    transfers?: 'active' | 'inactive' | 'pending';
    tax_reporting_us_1099_k?: 'active' | 'inactive' | 'pending';
  };

  // Settings
  defaultCurrency: string;
  statementDescriptor?: string;

  // Platform Fees (your revenue)
  platformFeePercentage: number;
  platformFeeFixed: number;

  // Onboarding
  onboardingCompleted: boolean;
  onboardingUrl?: string;

  // Metadata
  lastSyncAt?: Date;
  metadata?: Record<string, any>;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

export interface ConnectedPaymentAttributes {
  id: number;
  invoiceId: number;
  userId: number;
  customerId: number;
  stripeConnectAccountId: number;

  // Payment Details
  amount: number; // Amount in cents
  currency: string;

  // Stripe Connect Transaction
  stripePaymentIntentId: string;
  stripeChargeId?: string;
  stripeTransferId?: string;

  // Platform Revenue
  platformFeeAmount: number; // Platform fee in cents
  userReceiveAmount: number; // Amount user receives after fees in cents

  // Status
  status: PaymentStatus;
  paymentMethod: PaymentMethod;

  // Timing
  paymentDate: Date;
  transferDate?: Date;

  // Failure Handling
  failureCode?: string;
  failureMessage?: string;

  // Refunds
  refundedAmount: number; // Amount refunded in cents
  refundReason?: string;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

// Form interfaces
export interface ConnectAccountData {
  country: string;
  email: string;
  businessType: BusinessType;
  businessName?: string;
  firstName?: string;
  lastName?: string;
}

export interface ConnectAccountStats {
  account: {
    status: string;
    isActive: boolean;
    canAcceptPayments: boolean;
    needsAttention: boolean;
    message: string;
  };
  payments: {
    total: number;
    succeeded: number;
    failed: number;
    refunded: number;
    totalAmount: number;
    platformFees: number;
    userReceived: number;
  };
}

export interface PaymentIntentData {
  clientSecret: string;
  stripeAccountId: string;
  platformFee: number;
}

// Component prop interfaces
export interface StripeConnectSetupProps {
  onSetupComplete: () => void;
}

export interface ConnectAccountStatusProps {
  account: StripeConnectAccountAttributes;
  onRefresh?: () => void;
}

export interface ConnectedPaymentFormProps {
  invoice: {
    id: number;
    totalAmount: number;
    currency: string;
    invoiceNumber: string;
    amountDue?: number;
    amountPaid?: number;
  };
  customer: {
    id: number;
    name?: string;
    contactPerson?: string;
    email: string;
    billingAddressLine1?: string;
    billingCity?: string;
    billingState?: string;
    billingPostalCode?: string;
    billingCountry?: string;
  };
  onPaymentSuccess: (payment: ConnectedPaymentAttributes) => void;
  onPaymentError: (error: string) => void;
}

// Hook return types
export interface UseStripeConnectReturn {
  // Account data
  connectAccount: StripeConnectAccountAttributes | null;
  loading: boolean;
  error: string | null;

  // Actions
  createAccount: (accountData: ConnectAccountData) => Promise<void>;
  refreshAccount: () => Promise<void>;
  getOnboardingUrl: () => Promise<string>;
  getDashboardUrl: () => Promise<string>;

  // Status checks
  isSetupComplete: boolean;
  canAcceptPayments: boolean;
  requiresAction: boolean;
}
