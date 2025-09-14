// UI Components - Import from common components
export { Button, Input, Select, Modal, Table, LoadingSpinner, StatusBadge, Tooltip, Textarea, MoneyInput } from '../common/components/ui';

// Types - Import from common components
export type { 
  ButtonVariant, ButtonSize, ButtonProps,
  InputType, InputSize, InputState, InputProps,
  SelectOption, SelectProps,
  ModalProps,
  TableColumn, TableProps,
  SpinnerVariant, SpinnerSize, LoadingSpinnerProps,
  BadgeVariant, BadgeSize, StatusBadgeProps,
  TooltipProps, TextareaProps, MoneyInputProps
} from '../common/components/ui';

// Customer Components
export { default as CustomerSelector } from './invoices/CustomerSelector';
export { default as CustomerForm } from './customers/CustomerForm';
export { default as CustomerTable } from './CustomerTable';
export { default as CustomerFilters } from './customers/CustomerFilters';
export { default as CustomerBulkOperations } from './CustomerBulkOperations';
export { default as CustomerCard } from './CustomerCard';
export { default as CustomerProfileView } from './CustomerProfileView';

// Invoice Components
export { default as InvoicePreview } from './invoices/InvoicePreview';
export { default as InvoiceSettings } from './invoices/InvoiceSettings';
export { default as LineItemsTable } from './invoices/LineItemsTable';
export { default as InvoiceItemRow } from './invoices/InvoiceItemRow';
export { default as CalculationSummary } from './invoices/CalculationSummary';

// PDF Components
export { default as PDFPreviewModal } from './pdf/PDFPreviewModal';
export { default as CustomizationPanel } from './pdf/CustomizationPanel';
export { default as TemplateSelector } from './pdf/TemplateSelector';

// Email Components
export { default as EmailTemplateEditor } from './email/EmailTemplateEditor';
export { default as EmailPreview } from './email/EmailPreview';
export { default as TemplateLibrary } from './email/TemplateLibrary';
export { default as VariableInserter } from './email/VariableInserter';
export { default as ReminderSettings } from './email/ReminderSettings';
export { default as ReminderAnalytics } from './email/ReminderAnalytics';
export { default as ReminderTimeline } from './email/ReminderTimeline';

// Analytics Components
export { default as EmailAnalyticsDashboard } from './analytics/EmailAnalyticsDashboard';
export { default as EmailMetricsCards } from './analytics/EmailMetricsCards';
export { default as EmailPerformanceChart } from './analytics/EmailPerformanceChart';
export { default as TemplatePerformanceTable } from './analytics/TemplatePerformanceTable';
export { default as CustomerEngagementMatrix } from './analytics/CustomerEngagementMatrix';

// Layout Components
export { default as Layout } from './NewLayout';
export { default as NewLayout } from './NewLayout';
export { default as Navbar } from './Navbar';
export { default as Logo } from './Logo';
export { default as PageHeader } from './PageHeader';
export { default as ProtectedRoute } from './ProtectedRoute';
export { default as PaymentModal } from './PaymentModal';

// Stripe Connect Components
export { default as StripeConnectSetup } from './connect/StripeConnectSetup';
export { default as ConnectAccountStatus } from './connect/ConnectAccountStatus';
export { default as ConnectedPaymentForm } from './connect/ConnectedPaymentForm';
export { default as PaymentMethodSelector } from './connect/PaymentMethodSelector';
export { default as StripeCheckoutForm } from './connect/StripeCheckoutForm';
export { default as ManualPaymentForm } from './connect/ManualPaymentForm';

// Validation Utilities
export * from '../common/utils/validation';

// Form Validation Hooks
export * from '../hooks/useFormValidation';
