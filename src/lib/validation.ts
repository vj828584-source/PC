import type { Currency } from './types';
import { DEFAULT_CURRENCY, formatCurrency } from './currency';

export function sanitizeId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
}

export function clampStr(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

export function clampUrl(input: string, maxLen = 400): string {
  const trimmed = input.trim().slice(0, maxLen);
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

export function formatMoney(amount: number, currency: Currency = DEFAULT_CURRENCY): string {
  return formatCurrency(amount, currency, DEFAULT_CURRENCY);
}

export function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}
