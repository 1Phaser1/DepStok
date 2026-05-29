export type FormErrors<T extends string = string> = Partial<Record<T, string>>;

export function isPositiveInteger(value: string) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

export function isNonNegativeInteger(value: string) {
  return Number.isInteger(Number(value)) && Number(value) >= 0;
}

export function isNonNegativeNumber(value: string) {
  return value.trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function required(value: string, label: string) {
  return value.trim() ? '' : `${label} zorunludur.`;
}
