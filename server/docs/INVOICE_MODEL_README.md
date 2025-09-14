# Invoice Model - Business Logic & Methods

## Overview

The enhanced Invoice model provides comprehensive business logic for invoice management, including automatic calculations, status management, payment processing, and business rule validation. This model integrates seamlessly with the existing customer management system and provides a robust foundation for the invoicing system.

## Table of Contents

1. [Model Structure](#model-structure)
2. [Business Logic Methods](#business-logic-methods)
3. [Status Management](#status-management)
4. [Payment Processing](#payment-processing)
5. [Calculation Engine](#calculation-engine)
6. [Business Rules](#business-rules)
7. [Usage Examples](#usage-examples)
8. [Integration Points](#integration-points)
9. [Performance Considerations](#performance-considerations)
10. [Testing Guidelines](#testing-guidelines)

## Model Structure

### Core Attributes

```typescript
interface InvoiceAttributes {
  // Identity
  id: number;
  userId: number;
  customerId: number;
  invoiceNumber: string;
  referenceNumber?: string;
  
  // Dates
  issueDate: Date;
  dueDate: Date;
  sentDate?: Date;
  viewedDate?: Date;
  paidDate?: Date;
  
  // Status
  status: InvoiceStatus;
  paymentStatus: PaymentStatus;
  
  // Financial
  currency: string;
  exchangeRate: number;
  subtotal: number;
  discountAmount: number;
  discountPercentage: number;
  taxAmount: number;
  taxPercentage: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  
  // Content
  notes?: string;
  termsConditions?: string;
  footerText?: string;
  
  // Template
  templateId?: number;
  logoUrl?: string;
}
```

### Type Definitions

```typescript
export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'refunded';
```

## Business Logic Methods

### 1. calculateTotals()

Recalculates all invoice totals based on line items.

**Features:**
- Automatically calculates subtotal from line items
- Computes discount and tax amounts
- Updates percentage calculations
- Recalculates total amount and amount due
- Updates payment status automatically

**Usage:**
```typescript
const invoice = await Invoice.findByPk(1);
await invoice.calculateTotals();

// All financial fields are now updated
console.log(invoice.totalAmount); // Updated total
console.log(invoice.amountDue);   // Updated amount due
```

**Implementation Details:**
- Fetches all invoice items ordered by sort order
- Calculates line-by-line totals
- Applies business rules for discounts and taxes
- Saves changes to database
- Triggers payment status update

### 2. updateStatus(newStatus: InvoiceStatus)

Updates invoice status with business rule validation.

**Features:**
- Validates status transitions
- Automatically sets relevant dates
- Enforces business rules
- Updates payment status when needed

**Valid Status Transitions:**
```typescript
const validTransitions = {
  draft: ['sent', 'cancelled'],
  sent: ['viewed', 'paid', 'overdue', 'cancelled'],
  viewed: ['paid', 'overdue', 'cancelled'],
  paid: [], // Cannot change from paid
  overdue: ['paid', 'cancelled'],
  cancelled: [] // Cannot change from cancelled
};
```

**Usage:**
```typescript
const invoice = await Invoice.findByPk(1);

// Send the invoice
await invoice.updateStatus('sent');
// sentDate is automatically set

// Mark as viewed
await invoice.updateStatus('viewed');
// viewedDate is automatically set

// Mark as paid
await invoice.updateStatus('paid');
// paidDate is automatically set
```

**Business Rules:**
- Cannot cancel a paid invoice
- Overdue status is automatically managed
- Status changes trigger date updates
- Payment status is synchronized

### 3. addPayment(amount: number, paymentDate: Date)

Adds a payment to the invoice and updates all related fields.

**Features:**
- Validates payment amount and date
- Updates amount paid and amount due
- Creates payment record
- Updates payment status
- Triggers invoice status update if fully paid

**Usage:**
```typescript
const invoice = await Invoice.findByPk(1);

// Add a payment
await invoice.addPayment(500.00, new Date());

// Payment record is automatically created
// Invoice amounts are updated
// Status is updated if fully paid
```

**Validation Rules:**
- Payment amount must be positive
- Payment date cannot be in the future
- Payment creates automatic payment record
- Triggers recalculation of amounts

### 4. generateInvoiceNumber()

Generates a unique invoice number based on business rules.

**Features:**
- Creates timestamp-based unique numbers
- Includes year and month for organization
- Ensures uniqueness across the system
- Follows business numbering conventions

**Format:**
```
INV-YYYYMM-TIMESTAMP-RANDOM
Example: INV-202412-123456789
```

**Usage:**
```typescript
const invoice = new Invoice();
invoice.invoiceNumber = invoice.generateInvoiceNumber();
// Generates: INV-202412-123456789
```

### 5. isOverdue()

Checks if the invoice is overdue based on current date and due date.

**Features:**
- Considers invoice status
- Compares dates only (ignores time)
- Returns boolean result
- Used for automatic status updates

**Usage:**
```typescript
const invoice = await Invoice.findByPk(1);

if (invoice.isOverdue()) {
  console.log(`Invoice is ${invoice.getSummary().daysOverdue} days overdue`);
}
```

**Business Logic:**
- Paid invoices are never overdue
- Cancelled invoices are never overdue
- Compares only date portions (not time)

### 6. canBeDeleted()

Checks if the invoice can be safely deleted.

**Features:**
- Enforces business deletion rules
- Prevents deletion of sent/viewed invoices
- Prevents deletion of invoices with payments
- Only allows deletion of draft invoices

**Usage:**
```typescript
const invoice = await Invoice.findByPk(1);

if (invoice.canBeDeleted()) {
  await invoice.destroy();
} else {
  console.log('Invoice cannot be deleted');
}
```

**Deletion Rules:**
- Must be in draft status
- Must not have been sent
- Must not have been viewed
- Must have no payments

### 7. duplicate(options: InvoiceDuplicationOptions)

Creates a duplicate of the invoice with optional modifications.

**Features:**
- Copies invoice structure and items
- Generates new invoice number
- Allows customization of dates and customer
- Optionally includes line items
- Optionally includes payments

**Options Interface:**
```typescript
interface InvoiceDuplicationOptions {
  includeItems?: boolean;        // Default: true
  includePayments?: boolean;     // Default: false
  newIssueDate?: Date;          // Default: current date
  newDueDate?: Date;            // Default: current due + 30 days
  newCustomerId?: number;       // Default: same customer
}
```

**Usage:**
```typescript
const originalInvoice = await Invoice.findByPk(1);

// Duplicate with all items
const duplicate = await originalInvoice.duplicate({
  includeItems: true,
  newIssueDate: new Date(),
  newDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
});

// Duplicate for different customer
const customerDuplicate = await originalInvoice.duplicate({
  newCustomerId: 2,
  includeItems: true
});
```

## Status Management

### Status Lifecycle

```
Draft → Sent → Viewed → Paid
  ↓        ↓       ↓
Cancelled  Overdue  Cancelled
```

### Automatic Status Updates

- **Overdue**: Automatically detected based on due date
- **Payment Status**: Automatically updated based on amounts
- **Date Tracking**: Relevant dates set automatically

### Status Validation

```typescript
// Example of invalid transition
try {
  await invoice.updateStatus('cancelled');
} catch (error) {
  // Error: Cannot cancel a paid invoice
}
```

## Payment Processing

### Payment Flow

1. **Payment Addition**: `addPayment()` method
2. **Amount Updates**: Automatic recalculation
3. **Status Updates**: Payment status synchronization
4. **Record Creation**: Payment record in database
5. **Invoice Status**: Automatic update if fully paid

### Payment Status Logic

```typescript
if (amountDue <= 0) {
  paymentStatus = 'paid';
} else if (amountPaid > 0 && amountPaid < totalAmount) {
  paymentStatus = 'partially_paid';
} else if (amountPaid === 0) {
  paymentStatus = 'unpaid';
}
```

## Calculation Engine

### Automatic Calculations

The `calculateTotals()` method provides:

- **Subtotal**: Sum of all line item totals
- **Discounts**: Line-level and invoice-level discounts
- **Taxes**: Line-level and invoice-level taxes
- **Totals**: Final amounts with all calculations
- **Amount Due**: Remaining balance

### Calculation Formula

```
Line Total = Quantity × Unit Price
Subtotal = Σ(Line Totals)
Discount Amount = Σ(Line Discounts)
Tax Amount = Σ(Line Taxes)
Total Amount = Subtotal - Discount Amount + Tax Amount
Amount Due = Total Amount - Amount Paid
```

### Precision Handling

- All calculations use 2 decimal places
- Currency amounts are properly rounded
- Percentages calculated to 2 decimal places
- Automatic validation of calculated values

## Business Rules

### Invoice Creation

- Invoice number must be unique
- Due date must be in the future
- Currency must be supported
- Exchange rate must be positive

### Status Transitions

- Draft → Sent: Invoice can be sent
- Sent → Viewed: Customer has viewed
- Any → Paid: Full payment received
- Any → Cancelled: Business rules apply

### Payment Rules

- Cannot pay more than total amount
- Payment dates cannot be in future
- Automatic status updates on payment
- Payment records are mandatory

### Deletion Rules

- Only draft invoices can be deleted
- No sent/viewed invoices can be deleted
- Invoices with payments cannot be deleted
- Soft delete is enabled (paranoid mode)

## Usage Examples

### Complete Invoice Workflow

```typescript
// 1. Create invoice
const invoice = await Invoice.create({
  userId: 1,
  customerId: 1,
  invoiceNumber: 'INV-001',
  issueDate: new Date(),
  dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  currency: 'USD',
  status: 'draft'
});

// 2. Add line items (via InvoiceItem model)
// ... add items ...

// 3. Calculate totals
await invoice.calculateTotals();

// 4. Send invoice
await invoice.updateStatus('sent');

// 5. Add payment
await invoice.addPayment(500.00, new Date());

// 6. Check status
console.log(invoice.status); // 'sent' or 'paid'
console.log(invoice.isOverdue()); // false
```

### Invoice Management

```typescript
// Find overdue invoices
const overdueInvoices = await Invoice.findAll({
  where: {
    status: ['sent', 'viewed'],
    dueDate: { [Op.lt]: new Date() }
  }
});

// Update overdue status
for (const invoice of overdueInvoices) {
  if (invoice.isOverdue()) {
    await invoice.updateStatus('overdue');
  }
}

// Get invoice summary
const summary = invoice.getSummary();
console.log(`Days overdue: ${summary.daysOverdue}`);
console.log(`Payment progress: ${summary.paymentProgress}%`);
```

### Invoice Duplication

```typescript
// Duplicate for recurring billing
const recurringInvoice = await originalInvoice.duplicate({
  includeItems: true,
  newIssueDate: new Date(),
  newDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
});

// Duplicate for different customer
const customerInvoice = await originalInvoice.duplicate({
  newCustomerId: 2,
  includeItems: true
});
```

## Integration Points

### With InvoiceItem Model

- Automatic total calculations
- Line item aggregation
- Sort order consideration
- Bulk operations support

### With Payment Model

- Automatic payment record creation
- Payment status synchronization
- Amount tracking
- Audit trail maintenance

### With Customer Model

- Customer validation
- Customer-specific rules
- Relationship integrity
- Cascade operations

### With User Model

- User ownership
- Permission checking
- Audit trail
- Multi-tenant support

## Performance Considerations

### Database Operations

- Use indexes on frequently queried fields
- Batch operations for bulk updates
- Efficient status queries
- Proper relationship loading

### Calculation Optimization

- Cache calculated values when possible
- Batch calculations for multiple invoices
- Efficient line item aggregation
- Minimize database round trips

### Memory Management

- Lazy loading of related data
- Efficient status checking
- Proper cleanup of temporary data
- Memory-efficient duplication

## Testing Guidelines

### Unit Tests

```typescript
describe('Invoice Model', () => {
  describe('calculateTotals()', () => {
    it('should calculate correct totals from line items', async () => {
      // Test implementation
    });
  });

  describe('updateStatus()', () => {
    it('should validate status transitions', async () => {
      // Test implementation
    });
  });

  describe('addPayment()', () => {
    it('should create payment record and update amounts', async () => {
      // Test implementation
    });
  });
});
```

### Integration Tests

- Test with real database
- Test relationship integrity
- Test business rule enforcement
- Test performance under load

### Test Data

- Create realistic invoice scenarios
- Test edge cases and error conditions
- Validate business rule compliance
- Test performance with large datasets

## Error Handling

### Common Errors

```typescript
try {
  await invoice.updateStatus('invalid-status');
} catch (error) {
  // Handle invalid status transition
}

try {
  await invoice.addPayment(-100, new Date());
} catch (error) {
  // Handle invalid payment amount
}

try {
  await invoice.calculateTotals();
} catch (error) {
  // Handle calculation errors
}
```

### Error Types

- **Validation Errors**: Business rule violations
- **Calculation Errors**: Mathematical operation failures
- **Database Errors**: Data integrity issues
- **Business Logic Errors**: Invalid state transitions

## Future Enhancements

### Planned Features

1. **Multi-Currency Support**: Enhanced exchange rate handling
2. **Tax Engine**: Complex tax calculation rules
3. **Discount Engine**: Advanced discount strategies
4. **Workflow Engine**: Custom approval workflows
5. **Integration APIs**: Third-party system integration

### Performance Improvements

1. **Caching Layer**: Redis-based caching
2. **Async Processing**: Background calculation jobs
3. **Database Optimization**: Query optimization
4. **Memory Management**: Efficient data structures

---

*This documentation is maintained alongside the codebase and should be updated when new features or methods are added.*
