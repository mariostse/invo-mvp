# Invoice Creation Interface

## Overview

The Invoice Creation Interface provides a comprehensive, professional-grade invoice editor with real-time calculations, split-view design, and intuitive user experience. Built with React, TypeScript, and Tailwind CSS, it offers both desktop and mobile-optimized interfaces.

## Table of Contents

1. [Features](#features)
2. [Architecture](#architecture)
3. [Components](#components)
4. [Usage](#usage)
5. [Keyboard Shortcuts](#keyboard-shortcuts)
6. [Auto-save Functionality](#auto-save-functionality)
7. [Progress Tracking](#progress-tracking)
8. [Responsive Design](#responsive-design)
9. [State Management](#state-management)
10. [Integration Points](#integration-points)
11. [Customization](#customization)
12. [Performance Considerations](#performance-considerations)
13. [Testing Guidelines](#testing-guidelines)

## Features

### 🎯 **Core Functionality**
- **Split-View Editor**: Desktop interface with left editor and right preview
- **Mobile-First Design**: Tabbed interface for mobile devices
- **Real-Time Calculations**: Automatic totals, discounts, and tax calculations
- **Auto-Save**: Automatic saving every 30 seconds with unsaved changes warning
- **Progress Tracking**: Visual progress indicator for invoice completion
- **Customer Management**: Integrated customer selection and management
- **Line Item Management**: Add, edit, remove, and reorder invoice items

### 🎨 **User Experience**
- **Professional Design**: Clean, modern interface with consistent styling
- **Smooth Animations**: Framer Motion animations for smooth transitions
- **Keyboard Shortcuts**: Power-user shortcuts for efficient editing
- **Unsaved Changes Warning**: Prevents accidental data loss
- **Success Notifications**: Visual feedback for successful operations
- **Loading States**: Proper loading indicators throughout the interface

### 📱 **Responsive Features**
- **Desktop Split-View**: Full-width editor with collapsible preview
- **Mobile Tabbed Interface**: Edit and Preview tabs for small screens
- **Adaptive Layout**: Responsive breakpoints for all screen sizes
- **Touch Optimized**: Mobile-friendly touch interactions

## Architecture

### Component Structure

```
InvoiceEditor (Main Container)
├── Header (Navigation, Progress, Actions)
├── Main Content
│   ├── Desktop: Split View
│   │   ├── Left: InvoiceForm
│   │   └── Right: InvoicePreview (Collapsible)
│   └── Mobile: Tabbed Interface
│       ├── Edit Tab: InvoiceForm
│       └── Preview Tab: InvoicePreview
├── Modals
│   ├── Unsaved Changes Warning
│   └── Customer Selector
└── Toast Notifications
```

### Data Flow

```
useInvoiceEditor Hook
├── Invoice State
├── Items State
├── Customer State
├── Progress Calculation
├── Auto-save Logic
└── Change Tracking
```

## Components

### 1. InvoiceEditor (`InvoiceEditor.tsx`)

**Main container component with split-view design and mobile responsiveness.**

**Props:**
```typescript
interface InvoiceEditorProps {
  invoiceId?: string; // for editing existing invoice
}
```

**Features:**
- Split-screen layout (desktop) / Tabbed interface (mobile)
- Auto-save every 30 seconds
- Keyboard shortcuts support
- Progress tracking
- Unsaved changes warning
- Responsive design

**Usage:**
```typescript
import { InvoiceEditor } from './pages/InvoiceEditor';

// Create new invoice
<InvoiceEditor />

// Edit existing invoice
<InvoiceEditor invoiceId="123" />
```

### 2. InvoiceForm (`InvoiceForm.tsx`)

**Form component for editing invoice details, customer information, and line items.**

**Props:**
```typescript
interface InvoiceFormProps {
  invoice: InvoiceAttributes | null;
  onSave: () => Promise<void>;
  onCustomerChange: (customer: CustomerAttributes) => void;
  onInvoiceDetailsChange: (updates: Partial<InvoiceAttributes>) => void;
  onAddItem: () => void;
  onUpdateItem: (id: number, updates: Partial<InvoiceItemAttributes>) => void;
  onRemoveItem: (id: number) => void;
  saving: boolean;
  hasUnsavedChanges: boolean;
}
```

**Features:**
- Expandable sections (Customer, Details, Items)
- Customer selection modal
- Invoice details form
- Line items table with real-time calculations
- Progress tracking
- Save button with status

**Sections:**
1. **Customer Information**: Customer selection and display
2. **Invoice Details**: Basic invoice information and settings
3. **Invoice Items**: Line items with calculations
4. **Save Controls**: Save button and status indicators

### 3. InvoicePreview (`InvoicePreview.tsx`)

**Professional invoice preview component showing how the invoice will appear to customers.**

**Props:**
```typescript
interface InvoicePreviewProps {
  invoice: InvoiceAttributes | null;
}
```

**Features:**
- Professional invoice layout
- Company branding section
- Customer billing information
- Line items table
- Totals calculation
- Status badges
- Download and send actions

**Layout:**
- Header with company information
- Invoice details (number, dates, status)
- Customer billing section
- Items table
- Totals summary
- Notes and terms
- Footer with payment information

### 4. CustomerSelector (`CustomerSelector.tsx`)

**Modal component for searching and selecting customers for invoices.**

**Props:**
```typescript
interface CustomerSelectorProps {
  onSelect: (customer: CustomerAttributes) => void;
  onCancel: () => void;
}
```

**Features:**
- Customer search functionality
- Customer list with detailed information
- Selection indicators
- Create new customer option
- Responsive design

### 5. InvoiceItemRow (`InvoiceItemRow.tsx`)

**Editable row component for invoice line items with real-time calculations.**

**Props:**
```typescript
interface InvoiceItemRowProps {
  item: InvoiceItemAttributes;
  onUpdate: (id: number, updates: Partial<InvoiceItemAttributes>) => void;
  onRemove: (id: number) => void;
  onReorder: (id: number, direction: 'up' | 'down') => void;
  isFirst: boolean;
  isLast: boolean;
  currency: string;
}
```

**Features:**
- Real-time line total calculations
- Quantity and price inputs
- Discount and tax percentage inputs
- Drag and drop reordering
- Remove item functionality
- Currency formatting

## Usage

### Basic Invoice Creation

```typescript
import { InvoiceEditor } from './pages/InvoiceEditor';

function App() {
  return (
    <div className="App">
      <InvoiceEditor />
    </div>
  );
}
```

### Editing Existing Invoice

```typescript
import { InvoiceEditor } from './pages/InvoiceEditor';

function EditInvoice() {
  const invoiceId = "123";
  
  return (
    <InvoiceEditor invoiceId={invoiceId} />
  );
}
```

### Custom Hook Usage

```typescript
import { useInvoiceEditor } from './hooks/useInvoiceEditor';

function MyComponent() {
  const {
    invoice,
    items,
    customer,
    loading,
    saving,
    hasUnsavedChanges,
    progress,
    saveInvoice,
    addInvoiceItem,
    updateInvoiceItem,
    removeInvoiceItem
  } = useInvoiceEditor("123");

  // Use the hook's functionality
  const handleSave = async () => {
    await saveInvoice();
  };

  return (
    // Your component JSX
  );
}
```

## Keyboard Shortcuts

### Available Shortcuts

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Ctrl + S` | Save | Save the current invoice |
| `Ctrl + N` | New Item | Add a new line item |
| `Ctrl + P` | Preview Toggle | Toggle preview mode |
| `Esc` | Go Back | Navigate back to invoices list |

### Implementation

```typescript
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Ctrl+S for save
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    
    // Ctrl+N for new item
    if (e.ctrlKey && e.key === 'n') {
      e.preventDefault();
      addInvoiceItem();
    }
    
    // Ctrl+P for preview toggle
    if (e.ctrlKey && e.key === 'p') {
      e.preventDefault();
      setIsPreviewMode(!isPreviewMode);
    }
    
    // Escape to go back
    if (e.key === 'Escape') {
      handleGoBack();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [isPreviewMode, hasUnsavedChanges]);
```

## Auto-save Functionality

### Implementation Details

- **Trigger**: Every 30 seconds when there are unsaved changes
- **Conditions**: Only triggers when `hasUnsavedChanges` is true and not currently loading
- **Timer Management**: Clears existing timer when new changes are made
- **Error Handling**: Graceful fallback for failed auto-saves

### Code Example

```typescript
useEffect(() => {
  if (hasUnsavedChanges && !loading) {
    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    // Set new timer for 30 seconds
    autoSaveTimerRef.current = setTimeout(() => {
      handleAutoSave();
    }, 30000);
  }
  
  return () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
  };
}, [hasUnsavedChanges, loading]);
```

## Progress Tracking

### Progress Calculation

The interface tracks completion progress across three main areas:

1. **Customer Information** (33.33%)
   - Customer selected: 100%
   - No customer: 0%

2. **Invoice Items** (33.33%)
   - Items added with description and price: 100%
   - No items or incomplete items: 0%

3. **Invoice Details** (33.33%)
   - Invoice number, issue date, due date: 100%
   - Missing required fields: 0%

### Progress Display

```typescript
const progressPercentage = Math.round(
  (progress.customer + progress.items + progress.details) / 3 * 100
);

// Visual progress bar
<div className="w-32 bg-gray-200 rounded-full h-2">
  <div
    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
    style={{ width: `${progressPercentage}%` }}
  />
</div>
```

## Responsive Design

### Breakpoint Strategy

- **Mobile**: `< 768px` - Tabbed interface
- **Desktop**: `≥ 768px` - Split-view interface

### Mobile Interface

```typescript
const [isMobile, setIsMobile] = useState(false);

useEffect(() => {
  const checkMobile = () => {
    setIsMobile(window.innerWidth < 768);
  };
  
  checkMobile();
  window.addEventListener('resize', checkMobile);
  
  return () => window.removeEventListener('resize', checkMobile);
}, []);
```

### Desktop Interface

```typescript
{/* Desktop: Split view */}
<div className="flex h-[calc(100vh-4rem)]">
  {/* Left side - Editor */}
  <div className={`flex-1 overflow-y-auto ${isPreviewMode ? 'w-1/2' : 'w-full'}`}>
    <InvoiceForm {...formProps} />
  </div>

  {/* Right side - Preview */}
  {isPreviewMode && (
    <motion.div className="w-1/2 border-l border-gray-200 bg-white overflow-y-auto">
      <InvoicePreview invoice={invoice} />
    </motion.div>
  )}
</div>
```

## State Management

### Custom Hook: `useInvoiceEditor`

The hook manages all invoice-related state and operations:

```typescript
export const useInvoiceEditor = (invoiceId?: string): UseInvoiceEditorReturn => {
  // State
  const [invoice, setInvoice] = useState<InvoiceAttributes | null>(null);
  const [items, setItems] = useState<InvoiceItemAttributes[]>([]);
  const [customer, setCustomer] = useState<CustomerAttributes | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [progress, setProgress] = useState({ customer: 0, items: 0, details: 0 });

  // Actions
  const saveInvoice = useCallback(async () => { /* ... */ }, []);
  const createInvoice = useCallback(async () => { /* ... */ }, []);
  const updateInvoice = useCallback(async () => { /* ... */ }, []);
  const addInvoiceItem = useCallback(() => { /* ... */ }, []);
  const updateInvoiceItem = useCallback((id, updates) => { /* ... */ }, []);
  const removeInvoiceItem = useCallback((id) => { /* ... */ }, []);

  return { /* state and actions */ };
};
```

### Change Tracking

```typescript
useEffect(() => {
  if (invoice && items.length > 0) {
    const currentState = JSON.stringify({ invoice, items, customer });
    const hasChanges = currentState !== originalState;
    setHasUnsavedChanges(hasChanges);
  }
}, [invoice, items, customer, originalState]);
```

## Integration Points

### Backend API Integration

**Current Status**: Mock data implementation
**Future Implementation**: Replace mock calls with real API endpoints

```typescript
// TODO: Replace with actual API call
// const response = await api.getInvoice(id);
// const invoiceData = response.data;

// Mock API call
await new Promise(resolve => setTimeout(resolve, 1000));
```

### Required API Endpoints

1. **GET /api/invoices/:id** - Fetch invoice details
2. **POST /api/invoices** - Create new invoice
3. **PUT /api/invoices/:id** - Update existing invoice
4. **GET /api/customers** - Fetch customer list
5. **POST /api/customers** - Create new customer

### Authentication Integration

```typescript
// TODO: Get from auth context
const userId = 1; // Replace with actual user ID from auth
```

## Customization

### Styling Customization

The interface uses Tailwind CSS with custom design tokens:

```typescript
// Custom color palette
colors: {
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
    // ... more shades
  }
}

// Custom spacing
spacing: {
  '18': '4.5rem',
  '88': '22rem',
  // ... custom spacing values
}
```

### Component Customization

Each component can be customized through props and CSS classes:

```typescript
// Custom styling
<InvoiceForm
  className="custom-form-styles"
  // ... other props
/>

// Custom theme
<div className="theme-dark">
  <InvoiceEditor />
</div>
```

## Performance Considerations

### Optimization Strategies

1. **Memoization**: Use `useMemo` and `useCallback` for expensive operations
2. **Lazy Loading**: Load components and data on demand
3. **Debounced Updates**: Prevent excessive API calls during rapid input
4. **Virtual Scrolling**: For large invoice item lists

### Memory Management

```typescript
// Cleanup timers
useEffect(() => {
  return () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
  };
}, []);

// Cleanup event listeners
useEffect(() => {
  window.addEventListener('resize', checkMobile);
  return () => window.removeEventListener('resize', checkMobile);
}, []);
```

## Testing Guidelines

### Unit Testing

```typescript
describe('InvoiceEditor', () => {
  it('should render create invoice form when no invoiceId provided', () => {
    render(<InvoiceEditor />);
    expect(screen.getByText('Create Invoice')).toBeInTheDocument();
  });

  it('should render edit invoice form when invoiceId provided', () => {
    render(<InvoiceEditor invoiceId="123" />);
    expect(screen.getByText('Edit Invoice')).toBeInTheDocument();
  });
});
```

### Integration Testing

```typescript
describe('Invoice Creation Flow', () => {
  it('should create invoice successfully', async () => {
    render(<InvoiceEditor />);
    
    // Fill in customer information
    fireEvent.click(screen.getByText('Select Customer'));
    
    // Fill in invoice details
    fireEvent.change(screen.getByLabelText('Invoice Number'), {
      target: { value: 'INV-001' }
    });
    
    // Add line items
    fireEvent.click(screen.getByText('Add Item'));
    
    // Save invoice
    fireEvent.click(screen.getByText('Save Invoice'));
    
    // Verify success
    await waitFor(() => {
      expect(screen.getByText('Invoice saved successfully!')).toBeInTheDocument();
    });
  });
});
```

### Test Coverage

- **Component Rendering**: All components render correctly
- **User Interactions**: All user actions work as expected
- **State Management**: State updates correctly
- **API Integration**: Mock API calls work properly
- **Responsive Design**: Mobile and desktop layouts work
- **Accessibility**: Keyboard navigation and screen readers

## Future Enhancements

### Planned Features

1. **Advanced Calculations**: Complex tax rules and discount strategies
2. **Template System**: Multiple invoice templates
3. **PDF Generation**: Built-in PDF export
4. **Email Integration**: Direct email sending
5. **Multi-Currency**: Enhanced currency handling
6. **Offline Support**: Work offline with sync when online

### Performance Improvements

1. **Caching**: Implement React Query for data caching
2. **Optimistic Updates**: Immediate UI updates with rollback on error
3. **Background Sync**: Sync changes in background
4. **Compression**: Compress large invoice data

---

*This documentation is maintained alongside the codebase and should be updated when new features or components are added.*
