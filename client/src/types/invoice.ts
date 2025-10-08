export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
  notes?: string;
  taxRate?: number;
}

export interface Client {
  id?: string;
  name: string;
  email: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  phone?: string;
}

export interface InvoiceTotals {
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountRate: number;
  discountAmount: number;
  total: number;
}

export interface PaymentDetails {
  iban?: string;
  bic?: string;
  sortCode?: string;
  accountNumber?: string;
  paymentLink?: string;
}

export interface Invoice {
  id?: string;
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  client?: Client;
  items: InvoiceItem[];
  totals: InvoiceTotals;
  paymentTerms: number; // days
  notes?: string;
  paymentInstructions?: string;
  currency: string;
  paymentDetails?: PaymentDetails;
}

export interface PaymentTerm {
  value: number;
  label: string;
}

// Legacy types for existing components
export interface InvoiceData {
  id?: string;
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  client?: Client;
  items: InvoiceItem[];
  totals: InvoiceTotals;
  paymentTerms: number;
  notes?: string;
  paymentInstructions?: string;
  currency: string;
  paymentDetails?: PaymentDetails;
}

export interface InvoiceItemAttributes {
  id?: string;
  invoiceId?: number;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercentage: number;
  taxPercentage: number;
  lineTotal: number;
  itemCode?: string;
  discountAmount?: number;
  taxAmount?: number;
  sortOrder?: number;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

export const PAYMENT_TERMS: PaymentTerm[] = [
  { value: 0, label: 'Due on receipt' },
  { value: 15, label: 'Net 15' },
  { value: 30, label: 'Net 30' },
  { value: 45, label: 'Net 45' },
  { value: 60, label: 'Net 60' },
  { value: 90, label: 'Net 90' }
];