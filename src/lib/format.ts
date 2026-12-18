import type { FirestoreDate, OrderRecord } from '../types';

export function parseFirestoreDate(value: FirestoreDate): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  if (typeof value === 'object') {
    if ('toDate' in value && typeof value.toDate === 'function') {
      const d = value.toDate();
      return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
    }
    if ('seconds' in value && typeof value.seconds === 'number') {
      return new Date(value.seconds * 1000);
    }
  }
  return null;
}

export function formatDate(value: FirestoreDate): string {
  const date = parseFirestoreDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value: FirestoreDate): string {
  const date = parseFirestoreDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatINR(amount: number | undefined | null): string {
  const safe = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function getOrderTotal(order: OrderRecord): number {
  const raw =
    order.finalPrice ??
    order.priceBreakdown?.totalPrice ??
    order.estimatedPrice ??
    0;
  const numeric = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function toNumericValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function formatAddOnValue(value: unknown): string {
  if (value === undefined || value === null || value === '' || value === false) {
    return 'Not Included';
  }
  if (value === true) return 'Included';
  const num = toNumericValue(value);
  if (num !== null) {
    return num === 0 ? 'Included (₹0)' : formatINR(num);
  }
  return String(value);
}

export function getWhatsAppUrl(phone: string | undefined, name?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const message = name
    ? `Hi ${name}, reaching out regarding your project order with Mujtaba Alam.`
    : 'Hi, reaching out regarding your project order with Mujtaba Alam.';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatKeyLabel(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatCustomizationValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'None';
    return value
      .map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item)))
      .join(', ');
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== null && v !== undefined && v !== '')
      .map(([k, v]) => `${formatKeyLabel(k)}: ${formatCustomizationValue(v)}`);
    return entries.length > 0 ? entries.join(' · ') : '—';
  }
  return String(value);
}

export function getInitials(name?: string, fallback = 'MA'): string {
  if (!name || !name.trim()) return fallback;
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || fallback;
}
