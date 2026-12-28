import type { Currency } from './types';

export const DEFAULT_CURRENCY: Currency = 'INR';

// Configurable reference exchange rates for future international display switching.
// Business pricing records remain stored in their authoritative currency.
const APPROX_FROM_INR: Record<Currency, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0094,
};

const APPROX_TO_INR: Record<Currency, number> = {
  INR: 1,
  USD: 84,
  EUR: 91,
  GBP: 106,
};

export function currencySymbol(currency: Currency): string {
  switch (currency) {
    case 'INR':
      return '₹';
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
  }
}

export function formatINR(amount: number): string {
  if (!amount || amount <= 0) return 'Free';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatCurrency(
  amount: number,
  sourceCurrency: Currency = DEFAULT_CURRENCY,
  displayCurrency: Currency = DEFAULT_CURRENCY
): string {
  if (!amount || amount <= 0) return 'Free';
  const amountInINR =
    sourceCurrency === 'INR' ? amount : amount * APPROX_TO_INR[sourceCurrency];
  const converted =
    displayCurrency === 'INR' ? amountInINR : amountInINR * APPROX_FROM_INR[displayCurrency];
  const rounded =
    displayCurrency === 'INR' ? Math.round(converted) : Math.max(1, Math.round(converted));
  const locale = displayCurrency === 'INR' ? 'en-IN' : 'en-US';
  return `${currencySymbol(displayCurrency)}${rounded.toLocaleString(locale)}`;
}
