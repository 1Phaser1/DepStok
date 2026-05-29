import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | string) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function roleLabel(role: string) {
  const labels: Record<string, string> = {
    ADMIN: 'Yönetici',
    WAREHOUSE_STAFF: 'Depo Personeli',
    MANAGER: 'Müdür',
  };
  return labels[role] ?? role;
}
