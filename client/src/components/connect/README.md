# Stripe Connect Components

This directory contains React components for integrating Stripe Connect payment processing into your invoicing application.

## Components Overview

### 1. `StripeConnectSetup`
Main onboarding component for setting up Stripe Connect accounts.

**Props:**
```typescript
interface StripeConnectSetupProps {
  onSetupComplete: () => void;
}
```

**Usage:**
```tsx
import StripeConnectSetup from './components/connect/StripeConnectSetup';

function PaymentSettings() {
  const handleSetupComplete = () => {
    console.log('Stripe Connect setup completed!');
  };

  return (
    <StripeConnectSetup onSetupComplete={handleSetupComplete} />
  );
}
```

### 2. `ConnectAccountStatus`
Displays the current status of a connected Stripe account.

**Props:**
```typescript
interface ConnectAccountStatusProps {
  account: StripeConnectAccountAttributes;
  onRefresh?: () => void;
}
```

**Usage:**
```tsx
import ConnectAccountStatus from './components/connect/ConnectAccountStatus';

function AccountDashboard({ account, onRefresh }) {
  return (
    <ConnectAccountStatus
      account={account}
      onRefresh={onRefresh}
    />
  );
}
```

### 3. `ConnectedPaymentForm`
Handles payment processing through connected Stripe accounts using Elements.

**Props:**
```typescript
interface ConnectedPaymentFormProps {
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
```

**Usage:**
```tsx
import ConnectedPaymentForm from './components/connect/ConnectedPaymentForm';

function PaymentPage({ invoice, customer }) {
  const handlePaymentSuccess = (payment) => {
    console.log('Payment successful:', payment);
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
  };

  return (
    <ConnectedPaymentForm
      invoice={invoice}
      customer={customer}
      onPaymentSuccess={handlePaymentSuccess}
      onPaymentError={handlePaymentError}
    />
  );
}
```

### 4. `PaymentMethodSelector`
Unified component for selecting between different payment methods.

**Props:** Same as ConnectedPaymentFormProps

**Usage:**
```tsx
import PaymentMethodSelector from './components/connect/PaymentMethodSelector';

function InvoicePayment({ invoice, customer }) {
  const handlePaymentSuccess = (payment) => {
    console.log('Payment successful:', payment);
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
  };

  return (
    <PaymentMethodSelector
      invoice={invoice}
      customer={customer}
      onPaymentSuccess={handlePaymentSuccess}
      onPaymentError={handlePaymentError}
    />
  );
}
```

## Custom Hook

### `useStripeConnect`
Hook for managing Stripe Connect account state and operations.

```typescript
interface UseStripeConnectReturn {
  connectAccount: StripeConnectAccountAttributes | null;
  loading: boolean;
  error: string | null;
  createAccount: (accountData: ConnectAccountData) => Promise<void>;
  refreshAccount: () => Promise<void>;
  getOnboardingUrl: () => Promise<string>;
  getDashboardUrl: () => Promise<string>;
  isSetupComplete: boolean;
  canAcceptPayments: boolean;
  requiresAction: boolean;
}
```

**Usage:**
```tsx
import { useStripeConnect } from '../hooks/useStripeConnect';

function PaymentSettings() {
  const {
    connectAccount,
    loading,
    canAcceptPayments,
    refreshAccount
  } = useStripeConnect();

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {canAcceptPayments ? (
        <p>Payments are enabled!</p>
      ) : (
        <StripeConnectSetup onSetupComplete={refreshAccount} />
      )}
    </div>
  );
}
```

## Environment Variables

Add these to your `.env` file:

```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
```

## Integration Example

Here's a complete example of integrating Stripe Connect into an invoice detail page:

```tsx
import React, { useState } from 'react';
import { useStripeConnect } from '../hooks/useStripeConnect';
import PaymentMethodSelector from '../components/connect/PaymentMethodSelector';
import ConnectAccountStatus from '../components/connect/ConnectAccountStatus';
import { Modal } from '../common/components/ui/Modal';

function InvoiceDetail({ invoice, customer }) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { canAcceptPayments, connectAccount, refreshAccount } = useStripeConnect();

  const handlePaymentSuccess = (payment) => {
    console.log('Payment successful:', payment);
    setShowPaymentModal(false);
    // Refresh invoice data here
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
  };

  return (
    <div>
      {/* Payment Button */}
      {canAcceptPayments ? (
        <button
          onClick={() => setShowPaymentModal(true)}
          className="btn btn-primary"
        >
          Collect Payment
        </button>
      ) : (
        <button
          onClick={() => navigate('/settings/payments')}
          className="btn btn-outline"
        >
          Enable Payments
        </button>
      )}

      {/* Account Status (if account exists) */}
      {connectAccount && (
        <ConnectAccountStatus
          account={connectAccount}
          onRefresh={refreshAccount}
        />
      )}

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Collect Payment"
        size="lg"
      >
        <PaymentMethodSelector
          invoice={invoice}
          customer={customer}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentError={handlePaymentError}
        />
      </Modal>
    </div>
  );
}
```

## Styling

All components use Tailwind CSS classes and follow your existing design system. The components include:

- Responsive design for mobile and desktop
- Loading states and error handling
- Smooth animations using Framer Motion
- Accessible form controls and navigation

## Error Handling

Components include comprehensive error handling:

- Network errors when calling APIs
- Stripe-specific errors during payment processing
- Form validation errors
- Loading states for all async operations

## Security

- All payment data is handled securely through Stripe
- No sensitive card information stored locally
- Proper authentication using your existing API utilities
- PCI compliance handled by Stripe
