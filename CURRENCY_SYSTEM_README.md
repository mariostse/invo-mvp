# Multi-Currency System

## Overview
The application now supports multiple currencies with GBP (£) as the default base currency. Users can switch between different currencies from their account settings, and all monetary values throughout the application will automatically convert and display in the selected currency.

## Features

### Supported Currencies
- **GBP** (£) - British Pound (Default/Base Currency)
- **USD** ($) - US Dollar
- **EUR** (€) - Euro
- **CAD** (C$) - Canadian Dollar
- **AUD** (A$) - Australian Dollar
- **JPY** (¥) - Japanese Yen
- **CHF** (CHF) - Swiss Franc
- **SEK** (kr) - Swedish Krona
- **NOK** (kr) - Norwegian Krone
- **DKK** (kr) - Danish Krone

### Key Features
1. **Real-time Exchange Rates**: Automatically fetches current exchange rates from reliable APIs
2. **Automatic Conversion**: All monetary values are automatically converted from GBP to the selected currency
3. **Persistent Settings**: Currency preference is saved in localStorage and persists across sessions
4. **Consistent Formatting**: All currency displays use the same formatting throughout the application
5. **Base Currency**: All data is stored in GBP and converted on-the-fly

## How It Works

### Currency Context
The `CurrencyContext` manages:
- Selected currency preference
- Exchange rate data
- Currency conversion functions
- Formatting utilities

### Data Flow
1. **Storage**: All monetary data is stored in GBP (base currency)
2. **Conversion**: When displaying, amounts are converted using current exchange rates
3. **Formatting**: Values are formatted according to the selected currency's locale

### Exchange Rate Updates
- Rates are fetched from ExchangeRate-API (free tier)
- Updates every 6 hours automatically
- Fallback to static rates if API is unavailable

## Usage

### Changing Currency
1. Go to **Account** → **Preferences** tab
2. Select your preferred currency from the dropdown
3. Changes apply immediately across the entire application

### Currency Display
- **Dashboard**: Shows current currency in the header
- **Invoices**: Currency indicator in the page header
- **All Pages**: Monetary values automatically display in selected currency

## Technical Implementation

### Frontend Components
- `CurrencyContext`: Manages currency state and conversions
- `useCurrency`: Hook for accessing currency functionality
- Updated all pages to use the new currency system

### Backend Updates
- Email service: Uses GBP formatting for invoice emails
- Stripe service: Uses GBP as default currency for payments

### Files Modified
- `client/src/contexts/CurrencyContext.js` (New)
- `client/src/App.js` - Added CurrencyProvider
- `client/src/pages/Account.js` - Currency selector
- `client/src/pages/Dashboard.js` - Currency display and formatting
- `client/src/pages/Invoices.js` - Currency display and formatting
- `client/src/pages/Payments.js` - Currency formatting
- `client/src/pages/Reports.js` - Currency formatting
- `client/src/pages/InvoiceDetail.js` - Currency formatting
- `server/services/emailService.js` - GBP formatting
- `server/services/stripeService.js` - GBP currency

## Benefits

1. **Global Reach**: Support for international customers and businesses
2. **User Experience**: Users can view amounts in their preferred currency
3. **Professional Appearance**: Proper currency formatting for different locales
4. **Flexibility**: Easy to add new currencies in the future
5. **Consistency**: Unified currency handling across the entire application

## Future Enhancements

- Add more currencies as needed
- Implement currency-specific tax calculations
- Add currency conversion history
- Support for multiple base currencies
- Real-time rate notifications for significant changes

## Notes

- All monetary calculations are performed in GBP and then converted
- Exchange rates are cached and updated periodically
- The system gracefully handles API failures with fallback rates
- Currency changes are immediate and affect all displayed values
