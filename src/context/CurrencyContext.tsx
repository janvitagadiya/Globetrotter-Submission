import React, { createContext, useContext, useState } from 'react';
import type { SupportedCurrency, CurrencyRate } from '../types';

export const CURRENCY_RATES: Record<SupportedCurrency, CurrencyRate> = {
  USD: { code: 'USD', symbol: '$', rateAgainstUSD: 1.0, name: 'US Dollar' },
  EUR: { code: 'EUR', symbol: '€', rateAgainstUSD: 0.92, name: 'Euro' },
  INR: { code: 'INR', symbol: '₹', rateAgainstUSD: 86.5, name: 'Indian Rupee' },
  GBP: { code: 'GBP', symbol: '£', rateAgainstUSD: 0.79, name: 'British Pound' }
};

interface CurrencyContextType {
  currency: SupportedCurrency;
  setCurrency: (c: SupportedCurrency) => void;
  rates: Record<SupportedCurrency, CurrencyRate>;
  convert: (amountUSD: number, targetCurrency?: SupportedCurrency) => number;
  formatPrice: (amountUSD: number, targetCurrency?: SupportedCurrency) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<SupportedCurrency>(() => {
    const saved = localStorage.getItem('globetrotter_currency');
    return (saved as SupportedCurrency) || 'USD';
  });

  const setCurrency = (c: SupportedCurrency) => {
    setCurrencyState(c);
    localStorage.setItem('globetrotter_currency', c);
  };

  const convert = (amountUSD: number, targetCurrency: SupportedCurrency = currency): number => {
    const rate = CURRENCY_RATES[targetCurrency]?.rateAgainstUSD || 1;
    return Math.round(amountUSD * rate);
  };

  const formatPrice = (amountUSD: number, targetCurrency: SupportedCurrency = currency): string => {
    const rateObj = CURRENCY_RATES[targetCurrency] || CURRENCY_RATES.USD;
    const val = Math.round(amountUSD * rateObj.rateAgainstUSD);
    
    // Formatting with commas
    const formattedNum = new Intl.NumberFormat('en-US').format(val);
    return `${rateObj.symbol}${formattedNum}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        rates: CURRENCY_RATES,
        convert,
        formatPrice
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
