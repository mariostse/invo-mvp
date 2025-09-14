import React, { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

// Supported currencies with their symbols and exchange rates (base: GBP)
const SUPPORTED_CURRENCIES = {
  GBP: { symbol: '£', name: 'British Pound', rate: 1.0 },
  USD: { symbol: '$', name: 'US Dollar', rate: 1.27 },
  EUR: { symbol: '€', name: 'Euro', rate: 1.17 },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', rate: 1.72 },
  AUD: { symbol: 'A$', name: 'Australian Dollar', rate: 1.94 },
  JPY: { symbol: '¥', name: 'Japanese Yen', rate: 185.0 },
  CHF: { symbol: 'CHF', name: 'Swiss Franc', rate: 1.10 },
  SEK: { symbol: 'kr', name: 'Swedish Krona', rate: 13.2 },
  NOK: { symbol: 'kr', name: 'Norwegian Krone', rate: 13.5 },
  DKK: { symbol: 'kr', name: 'Danish Krone', rate: 8.7 }
};

export const CurrencyProvider = ({ children }) => {
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState(SUPPORTED_CURRENCIES);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Load currency preference from localStorage
  useEffect(() => {
    const savedCurrency = localStorage.getItem('selectedCurrency');
    if (savedCurrency && SUPPORTED_CURRENCIES[savedCurrency]) {
      setSelectedCurrency(savedCurrency);
    }
  }, []);

  // Fetch real-time exchange rates from a reliable API
  useEffect(() => {
    fetchExchangeRates();
    
    // Update rates every 6 hours
    const interval = setInterval(fetchExchangeRates, 6 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchExchangeRates = async () => {
    try {
      // Using ExchangeRate-API (free tier) - you can replace with any reliable API
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/GBP');
      const data = await response.json();
      
      if (data.rates) {
        const newRates = { ...SUPPORTED_CURRENCIES };
        
        // Update rates with real data
        Object.keys(newRates).forEach(currency => {
          if (data.rates[currency]) {
            newRates[currency].rate = data.rates[currency];
          }
        });
        
        setExchangeRates(newRates);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.warn('Failed to fetch exchange rates, using fallback rates:', error);
      // Keep using the fallback rates if API fails
    }
  };

  const changeCurrency = (currencyCode) => {
    if (SUPPORTED_CURRENCIES[currencyCode]) {
      setSelectedCurrency(currencyCode);
      localStorage.setItem('selectedCurrency', currencyCode);
    }
  };

  const convertCurrency = (amount, fromCurrency = 'GBP', toCurrency = selectedCurrency) => {
    if (!amount || amount === 0) return 0;
    
    // Convert from base currency (GBP) to target currency
    const fromRate = exchangeRates[fromCurrency]?.rate || 1;
    const toRate = exchangeRates[toCurrency]?.rate || 1;
    
    // Convert: amount / fromRate * toRate
    return (amount / fromRate) * toRate;
  };

  const formatCurrency = (amount, currency = selectedCurrency, options = {}) => {
    if (amount === null || amount === undefined) return '$0.00';
    
    const currencyInfo = SUPPORTED_CURRENCIES[currency];
    if (!currencyInfo) return '$0.00';
    
    const convertedAmount = convertCurrency(amount, 'GBP', currency);
    
    const defaultOptions = {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      ...options
    };
    
    try {
      return new Intl.NumberFormat('en-US', defaultOptions).format(convertedAmount);
    } catch (error) {
      // Fallback formatting
      return `${currencyInfo.symbol}${convertedAmount.toFixed(2)}`;
    }
  };

  const getCurrencySymbol = (currency = selectedCurrency) => {
    return SUPPORTED_CURRENCIES[currency]?.symbol || '$';
  };

  const getCurrencyName = (currency = selectedCurrency) => {
    return SUPPORTED_CURRENCIES[currency]?.name || 'US Dollar';
  };

  const getSupportedCurrencies = () => {
    return Object.entries(SUPPORTED_CURRENCIES).map(([code, info]) => ({
      code,
      symbol: info.symbol,
      name: info.name
    }));
  };

  const value = {
    selectedCurrency,
    changeCurrency,
    convertCurrency,
    formatCurrency,
    getCurrencySymbol,
    getCurrencyName,
    getSupportedCurrencies,
    exchangeRates,
    lastUpdated,
    isBaseCurrency: selectedCurrency === 'USD'
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};
