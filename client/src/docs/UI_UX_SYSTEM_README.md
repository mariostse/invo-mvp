# UI/UX System Documentation

## Overview

This document provides comprehensive documentation for the invoicing system's UI/UX implementation. The system is built with React, TypeScript, Tailwind CSS, and Framer Motion, following modern design principles and accessibility standards.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Core Components](#core-components)
3. [Form Validation System](#form-validation-system)
4. [Styling & Theming](#styling--theming)
5. [Responsive Design](#responsive-design)
6. [Accessibility Features](#accessibility-features)
7. [Performance Optimizations](#performance-optimizations)
8. [Usage Examples](#usage-examples)
9. [Customization Guide](#customization-guide)
10. [Best Practices](#best-practices)

## Architecture Overview

### Technology Stack
- **React 18+** with TypeScript for component development
- **Tailwind CSS** for utility-first styling
- **Framer Motion** for animations and transitions
- **Lucide React** for consistent iconography
- **Custom hooks** for form validation and state management

### Design Principles
- **Mobile-first approach** with responsive breakpoints
- **Consistent spacing and typography** using design tokens
- **Accessibility-first** with ARIA labels and keyboard navigation
- **Performance-optimized** with lazy loading and memoization
- **Maintainable** with reusable components and clear interfaces

## Core Components

### 1. Button Component (`Button.tsx`)

A versatile button component with multiple variants, sizes, and states.

**Features:**
- 6 variants: primary, secondary, danger, ghost, outline, link
- 4 sizes: sm, md, lg, xl
- Loading states with spinner
- Icon support (left/right)
- Full-width option
- Smooth hover animations

**Usage:**
```tsx
import { Button } from '../components';

<Button variant="primary" size="lg" loading>
  Submit
</Button>
```

### 2. Input Component (`Input.tsx`)

A flexible input component with comprehensive state handling.

**Features:**
- Multiple input types (text, email, password, etc.)
- 3 sizes: sm, md, lg
- Labels and helper text
- Error/success/warning states
- Left/right icons
- Full-width option
- Real-time validation support

**Usage:**
```tsx
import { Input } from '../components';

<Input
  type="email"
  label="Email Address"
  placeholder="Enter your email"
  error="Please enter a valid email"
  leftIcon={<Mail />}
/>
```

### 3. Select Component (`Select.tsx`)

A robust select component supporting single/multiple selections.

**Features:**
- Single and multiple selection
- Searchable options
- Option grouping
- Labels and placeholders
- Error/helper text
- Loading states
- Custom option rendering

**Usage:**
```tsx
import { Select } from '../components';

<Select
  options={[
    { value: 'us', label: 'United States' },
    { value: 'ca', label: 'Canada' }
  ]}
  placeholder="Select country"
  label="Country"
/>
```

### 4. Modal Component (`Modal.tsx`)

A customizable modal dialog with accessibility features.

**Features:**
- Customizable title and content
- Optional footer
- Multiple sizes
- Focus trapping
- Escape key closing
- Overlay click closing
- Smooth animations

**Usage:**
```tsx
import { Modal } from '../components';

<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="Confirm Action"
  size="md"
>
  <p>Are you sure you want to proceed?</p>
</Modal>
```

### 5. Table Component (`Table.tsx`)

A generic table component with sorting and pagination.

**Features:**
- Sortable columns
- Optional pagination
- Loading skeletons
- Empty state
- Row selection
- Row click handlers
- Responsive design

**Usage:**
```tsx
import { Table } from '../components';

<Table
  columns={columns}
  data={data}
  loading={loading}
  sortable
  pagination
/>
```

### 6. LoadingSpinner Component (`LoadingSpinner.tsx`)

A customizable loading spinner with multiple variants.

**Features:**
- 6 variants: default, primary, secondary, success, warning, danger
- 5 sizes: xs, sm, md, lg, xl
- Optional text
- Full-screen overlay option
- Smooth rotation animation

**Usage:**
```tsx
import { LoadingSpinner } from '../components';

<LoadingSpinner variant="primary" size="lg" text="Loading..." />
```

### 7. StatusBadge Component (`StatusBadge.tsx`)

A status badge component for displaying status information.

**Features:**
- 8 variants: success, warning, danger, info, pending, active, inactive, archived
- 3 sizes: sm, md, lg
- Optional icons
- Color-coded styling
- Smooth entry animations

**Usage:**
```tsx
import { StatusBadge } from '../components';

<StatusBadge variant="success" size="md" icon={<CheckCircle />}>
  Active
</StatusBadge>
```

## Form Validation System

### Validation Utilities (`validation.ts`)

Comprehensive validation utilities with support for:
- Field-level validation rules
- Real-time validation
- Email format validation
- Phone number formatting by country
- Postal code validation by country
- URL validation
- Numeric validation with min/max values
- Custom validation functions

**Key Functions:**
```typescript
// Validate a single field
const errors = validateField(value, rules, fieldName);

// Validate multiple fields
const result = validateFields(data, fieldRules);

// Format phone numbers
const formatted = formatPhoneNumber(phone, 'US');

// Format postal codes
const formatted = formatPostalCode(postalCode, 'CA');
```

### Form Validation Hook (`useFormValidation.ts`)

A powerful hook for form state management and validation.

**Features:**
- Real-time validation with debouncing
- Field-level error handling
- Form submission handling
- Dirty state tracking
- Touch field tracking
- Validation on change/blur/submit

**Usage:**
```typescript
const {
  formData,
  errors,
  isValid,
  isDirty,
  setFieldValue,
  validateForm,
  handleSubmit
} = useFormValidation({
  initialData: formData,
  validationRules: validationRules,
  validateOnChange: true,
  validateOnBlur: true,
  debounceMs: 300
});
```

## Styling & Theming

### Tailwind Configuration (`tailwind.config.js`)

Comprehensive Tailwind CSS configuration with:
- Custom color palette (primary, secondary, success, warning, danger, info, neutral, status)
- Extended spacing scale
- Custom font families (Inter, JetBrains Mono)
- Extended font sizes and line heights
- Custom border radius values
- Enhanced shadows (soft, medium, large, glow)
- Custom animations and keyframes
- Responsive breakpoints (xs, sm, md, lg, xl, 2xl, 3xl)
- Component plugins for consistent styling

### Global Styles (`globals.css`)

Global CSS with:
- CSS custom properties (variables)
- Base typography styles
- Focus management
- Scrollbar styling
- Print styles
- High contrast mode support
- Reduced motion support
- Touch device optimizations
- Accessibility utilities

### Design Tokens

**Colors:**
- Primary: Blue-based brand colors
- Secondary: Gray-based neutral colors
- Success: Green-based positive colors
- Warning: Yellow-based caution colors
- Danger: Red-based error colors
- Info: Blue-based informational colors
- Status: Semantic status colors

**Spacing:**
- Consistent 4px base unit
- Extended scale: xs (0.25rem) to 4xl (6rem)

**Typography:**
- Inter font family for UI
- JetBrains Mono for code
- Consistent line heights and font weights

**Shadows:**
- Soft shadows for cards
- Medium shadows for modals
- Large shadows for overlays
- Glow effects for focus states

## Responsive Design

### Breakpoint System
```css
/* Mobile-first approach */
xs: 475px    /* Extra small devices */
sm: 640px    /* Small devices */
md: 768px    /* Medium devices */
lg: 1024px   /* Large devices */
xl: 1280px   /* Extra large devices */
2xl: 1536px  /* 2X large devices */
3xl: 1920px  /* 3X large devices */
```

### Responsive Patterns
- **Mobile-first**: Base styles for mobile, enhancements for larger screens
- **Flexible layouts**: CSS Grid and Flexbox for adaptive layouts
- **Touch-friendly**: Minimum 44px touch targets
- **Content prioritization**: Important content visible on all screen sizes

## Accessibility Features

### ARIA Support
- Proper ARIA labels and descriptions
- Screen reader support
- Focus management and trapping
- Keyboard navigation support
- Semantic HTML structure

### Focus Management
- Visible focus indicators
- Focus trapping in modals
- Logical tab order
- Skip links for navigation

### Color & Contrast
- WCAG AA compliant color contrast
- High contrast mode support
- Color-independent status indicators
- Accessible color combinations

## Performance Optimizations

### Component Optimization
- React.memo for expensive components
- useCallback for event handlers
- useMemo for computed values
- Lazy loading for large components

### Animation Performance
- Hardware-accelerated animations
- Reduced motion support
- Efficient transition timing
- Optimized keyframe animations

### Bundle Optimization
- Tree shaking for unused styles
- Component-level imports
- Efficient icon imports
- Minimal bundle size impact

## Usage Examples

### Basic Form with Validation
```tsx
import { useFormValidation } from '../hooks/useFormValidation';
import { Input, Button } from '../components';

const validationRules = {
  email: { required: true, email: true },
  password: { required: true, minLength: 8 }
};

const LoginForm = () => {
  const {
    formData,
    errors,
    isValid,
    setFieldValue,
    handleSubmit
  } = useFormValidation({
    initialData: { email: '', password: '' },
    validationRules
  });

  const onSubmit = async (data) => {
    // Handle form submission
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit); }}>
      <Input
        type="email"
        value={formData.email}
        onChange={(e) => setFieldValue('email', e.target.value)}
        error={errors.find(e => e.field === 'email')?.message}
      />
      <Input
        type="password"
        value={formData.password}
        onChange={(e) => setFieldValue('password', e.target.value)}
        error={errors.find(e => e.field === 'password')?.message}
      />
      <Button type="submit" disabled={!isValid}>
        Login
      </Button>
    </form>
  );
};
```

### Data Table with Sorting
```tsx
import { Table } from '../components';

const CustomerTable = ({ customers }) => {
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'status', label: 'Status' }
  ];

  return (
    <Table
      columns={columns}
      data={customers}
      sortable
      pagination
      onRowClick={(customer) => console.log(customer)}
    />
  );
};
```

### Modal with Custom Content
```tsx
import { Modal, Button } from '../components';

const ConfirmDialog = ({ isOpen, onClose, onConfirm }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Action"
      size="sm"
    >
      <div className="space-y-4">
        <p>Are you sure you want to delete this item?</p>
        <div className="flex justify-end space-x-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
};
```

## Customization Guide

### Adding New Component Variants
```typescript
// In component file
export type ButtonVariant = 'primary' | 'secondary' | 'new-variant';

const buttonVariants = {
  // ... existing variants
  'new-variant': 'bg-new-color text-white hover:bg-new-color-dark'
};
```

### Extending Color Palette
```javascript
// In tailwind.config.js
colors: {
  // ... existing colors
  custom: {
    50: '#f0f9ff',
    500: '#3b82f6',
    900: '#1e3a8a'
  }
}
```

### Custom Animations
```javascript
// In tailwind.config.js
keyframes: {
  customAnimation: {
    '0%': { transform: 'scale(0)' },
    '100%': { transform: 'scale(1)' }
  }
},
animation: {
  'custom': 'customAnimation 0.5s ease-out'
}
```

## Best Practices

### Component Design
1. **Single Responsibility**: Each component should have one clear purpose
2. **Props Interface**: Define clear TypeScript interfaces for all props
3. **Default Props**: Provide sensible defaults for optional props
4. **Error Boundaries**: Wrap components in error boundaries for graceful failure
5. **Loading States**: Always provide loading states for async operations

### Accessibility
1. **Semantic HTML**: Use appropriate HTML elements
2. **ARIA Labels**: Provide descriptive labels for screen readers
3. **Keyboard Navigation**: Ensure all interactive elements are keyboard accessible
4. **Focus Management**: Maintain logical focus order
5. **Color Contrast**: Ensure sufficient color contrast ratios

### Performance
1. **Memoization**: Use React.memo, useMemo, and useCallback appropriately
2. **Lazy Loading**: Implement lazy loading for large components
3. **Bundle Splitting**: Split code into logical chunks
4. **Image Optimization**: Optimize images and use appropriate formats
5. **Animation Performance**: Use transform and opacity for smooth animations

### Testing
1. **Unit Tests**: Test individual component functionality
2. **Integration Tests**: Test component interactions
3. **Accessibility Tests**: Use tools like axe-core for accessibility testing
4. **Visual Regression**: Test for visual consistency across changes
5. **Cross-browser Testing**: Ensure compatibility across major browsers

## File Structure

```
client/src/
├── components/           # Reusable UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Select.tsx
│   ├── Modal.tsx
│   ├── Table.tsx
│   ├── LoadingSpinner.tsx
│   ├── StatusBadge.tsx
│   └── index.ts
├── hooks/               # Custom React hooks
│   ├── useFormValidation.ts
│   └── useCustomers.ts
├── common/
│   └── utils/
│       └── validation.ts
├── styles/
│   └── globals.css
└── docs/
    └── UI_UX_SYSTEM_README.md
```

## Dependencies

### Required Packages
```json
{
  "dependencies": {
    "react": "^18.0.0",
    "framer-motion": "^10.0.0",
    "lucide-react": "^0.263.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "typescript": "^5.0.0",
    "@types/react": "^18.0.0"
  }
}
```

## Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Chrome Mobile 90+
- **Accessibility**: Screen readers, keyboard navigation, high contrast mode

## Future Enhancements

1. **Dark Mode**: Implement comprehensive dark theme support
2. **Theme System**: Add multiple theme options
3. **Component Library**: Expand with more specialized components
4. **Storybook**: Add component documentation and testing
5. **Design System**: Create comprehensive design tokens and guidelines
6. **Internationalization**: Add multi-language support
7. **Advanced Animations**: Implement more complex animation patterns
8. **Performance Monitoring**: Add performance metrics and monitoring

## Contributing

When contributing to the UI/UX system:

1. Follow the established component patterns
2. Maintain accessibility standards
3. Add comprehensive TypeScript types
4. Include usage examples in documentation
5. Test across different screen sizes and browsers
6. Ensure performance doesn't regress
7. Update this documentation as needed

## Support

For questions or issues with the UI/UX system:

1. Check this documentation first
2. Review component examples and usage patterns
3. Consult the TypeScript interfaces for component props
4. Test with the provided examples
5. Create an issue with detailed reproduction steps

---

*This documentation is maintained alongside the codebase and should be updated when new features or components are added.*
