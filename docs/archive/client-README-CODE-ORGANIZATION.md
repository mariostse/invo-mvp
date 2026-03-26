# Code Organization - Invo Application

## Overview
This document outlines the new feature-based code organization structure for the Invo application, designed to improve maintainability, scalability, and developer experience.

## Directory Structure

```
src/
├── common/                    # Shared utilities and components
│   ├── components/           # Reusable UI components
│   ├── constants/            # Application constants
│   ├── hooks/               # Custom React hooks
│   ├── types/               # Type definitions and enums
│   ├── utils/               # Utility functions
│   └── index.js             # Main export file
├── features/                 # Feature-based modules
│   ├── auth/                # Authentication feature
│   │   └── services/        # Auth-related API services
│   ├── invoices/            # Invoice management feature
│   │   └── services/        # Invoice-related API services
│   ├── customers/           # Customer management feature
│   │   └── services/        # Customer-related API services
│   ├── payments/            # Payment management feature
│   │   └── services/        # Payment-related API services
│   ├── reports/             # Reporting and analytics feature
│   │   └── services/        # Report-related API services
│   ├── dashboard/           # Dashboard feature
│   │   └── services/        # Dashboard-related API services
│   └── index.js             # Main export file
├── contexts/                 # React Context providers
├── pages/                    # Page components
└── components/               # Legacy components (to be migrated)
```

## Key Principles

### 1. Feature-Based Organization
- Each business feature has its own directory
- Related services, components, and utilities are grouped together
- Clear separation of concerns between features

### 2. Common Utilities
- Shared functionality is centralized in the `common/` directory
- Reusable components, hooks, and utilities
- Consistent API patterns across the application

### 3. Service Layer
- Each feature has a dedicated service layer
- Centralized API communication
- Consistent error handling and data transformation

### 4. Dependency Management
- Clear import/export patterns
- Minimal cross-feature dependencies
- Centralized constants and types

## Common Utilities

### API Utilities (`common/utils/api.js`)
- Centralized HTTP client
- Authentication handling
- Error handling and response processing
- Consistent API patterns

### Constants (`common/constants/index.js`)
- API endpoints
- Application constants
- Configuration values
- Enums and type definitions

### Date Utilities (`common/utils/dateUtils.js`)
- Date formatting and parsing
- Date range calculations
- Relative time display
- Date validation

### Validation (`common/utils/validation.js`)
- Form validation rules
- Input sanitization
- Common validation patterns
- File upload validation

### Custom Hooks (`common/hooks/`)
- `useLocalStorage` - Local storage management
- Future hooks for common functionality

### Components (`common/components/`)
- `LoadingSpinner` - Reusable loading component
- Future shared UI components

## Feature Modules

### Authentication (`features/auth/`) - Not implemented
- User login/logout (planned)
- Registration (planned)
- Password management (planned)
- Token validation (planned)

### Invoices (`features/invoices/`)
- Invoice CRUD operations
- Status management
- Line item handling
- Invoice statistics

### Customers (`features/customers/`)
- Customer management
- Search and filtering
- Customer statistics
- Related data (invoices, payments)

### Payments (`features/payments/`)
- Payment processing
- Payment methods
- Refunds and adjustments
- Payment statistics

### Reports (`features/reports/`)
- Analytics data
- Report generation
- Data export
- Custom report types

### Dashboard (`features/dashboard/`)
- Overview statistics
- Recent activity
- Performance metrics
- Trend analysis

## Migration Guide

### 1. Update Imports
Replace direct imports with new organized imports:

```javascript
// Old
import { api } from '../utils/api';

// New
import { api } from '../common/utils/api';
// or
import { api } from '../common';
```

### 2. Use Service Layer
Replace direct API calls with service functions:

```javascript
// Old
const response = await fetch('/api/invoices');

// New
import { invoiceService } from '../features/invoices/services/invoiceService';
const invoices = await invoiceService.getInvoices();
```

### 3. Use Common Utilities
Leverage shared utilities for common operations:

```javascript
// Old
const formattedDate = new Date(date).toLocaleDateString();

// New
import { formatDate } from '../common/utils/dateUtils';
const formattedDate = formatDate(date, 'display');
```

### 4. Use Constants
Replace hardcoded values with constants:

```javascript
// Example for future authentication
// localStorage.setItem('authToken', token);

// Future implementation
// import { STORAGE_KEYS } from '../common/constants';
// // localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token); // Future auth
```

## Benefits

### 1. Maintainability
- Clear code organization
- Easy to locate specific functionality
- Consistent patterns across features

### 2. Scalability
- Easy to add new features
- Clear separation of concerns
- Minimal coupling between modules

### 3. Developer Experience
- Intuitive file structure
- Consistent API patterns
- Reusable utilities and components

### 4. Code Quality
- Centralized validation
- Consistent error handling
- Standardized API communication

## Future Enhancements

### 1. Component Migration
- Move page-specific components to feature directories
- Create shared component library
- Implement component composition patterns

### 2. State Management
- Feature-specific state management
- Shared state patterns
- Optimistic updates

### 3. Testing
- Feature-based test organization
- Shared test utilities
- Consistent testing patterns

### 4. Documentation
- API documentation
- Component documentation
- Usage examples and patterns

## Best Practices

### 1. Import Organization
```javascript
// External libraries
import React from 'react';
import { useNavigate } from 'react-router-dom';

// Common utilities
import { api, formatDate, STORAGE_KEYS } from '../common';

// Feature services
import { invoiceService } from '../features/invoices/services/invoiceService';

// Local imports
import './Component.css';
```

### 2. Service Layer Usage
```javascript
// Always use service layer for API calls
const handleSubmit = async (data) => {
  try {
    const result = await invoiceService.createInvoice(data);
    // Handle success
  } catch (error) {
    // Handle error
  }
};
```

### 3. Error Handling
```javascript
// Use consistent error handling patterns
try {
  const data = await service.method();
  return { success: true, data };
} catch (error) {
  console.error('Operation failed:', error);
  return { 
    success: false, 
    error: error.message || 'Operation failed' 
  };
}
```

### 4. Constants Usage
```javascript
// Use constants instead of magic strings
import { INVOICE_STATUSES, STORAGE_KEYS } from '../common';

if (status === INVOICE_STATUSES.PAID) {
  // Handle paid status
}

// localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token); // Future auth
```

This organization structure provides a solid foundation for the Invo application's continued growth and development.
