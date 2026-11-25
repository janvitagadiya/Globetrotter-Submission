import type { SupportedCurrency } from './trip';

export interface BudgetCategoryCost {
  category: 'accommodation' | 'food' | 'activities' | 'transport' | 'other';
  label: string;
  amountUSD: number;
  convertedAmount: number;
  percentage: number;
  color: string;
}

export interface BudgetBreakdown {
  accommodationTotal: number;
  foodTotal: number;
  activitiesTotal: number;
  transportTotal: number;
  otherTotal: number;
  grandTotal: number;
  grandTotalConverted: number;
  costPerDay: number;
  costPerDayConverted: number;
  costPerPerson: number;
  costPerPersonConverted: number;
  currency: SupportedCurrency;
  categories: BudgetCategoryCost[];
}

export interface CurrencyRate {
  code: SupportedCurrency;
  symbol: string;
  rateAgainstUSD: number;
  name: string;
}
