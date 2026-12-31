export type SupportedLocale = 'en' | 'te' | 'hi';

export interface SanitizedPhone {
  /** Digits-only number with country code (e.g. "919876543210") for wa.me links. */
  withCountryCode: string;
  /** Cleaned local 10-digit or "+<country><number>" format for sms: links. */
  localOrIntl: string;
}

const LOCALE_MAP: Record<SupportedLocale, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

/**
 * Formats a numeric amount using Indian numbering (en-IN) with 2 decimal places.
 */
export function formatCurrency(amount: number, currencySymbol = '₹'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const sign = safeAmount < 0 ? '-' : '';
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(safeAmount));

  return `${sign}${currencySymbol}${formatted}`;
}

/**
 * Formats an ISO timestamp into a readable date and time string for the given locale.
 */
export function formatBillDate(
  isoDate: string,
  locale: SupportedLocale = 'en'
): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  const intlLocale = LOCALE_MAP[locale] ?? 'en-IN';
  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(parsed);
}

/**
 * Normalizes phone numbers by stripping spaces, dashes, and parentheses,
 * and applying the Indian (+91) country code when a 10-digit mobile number is provided.
 */
export function sanitizePhoneForIndia(phone: string): SanitizedPhone {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  let digits = trimmed.replace(/\D/g, '');

  // Strip single leading zero on 11-digit domestic numbers (e.g. 09876543210)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  // Standard 10-digit Indian mobile number without country code
  if (digits.length === 10) {
    return {
      withCountryCode: `91${digits}`,
      localOrIntl: digits,
    };
  }

  // 12-digit Indian number already including 91 prefix
  if (digits.length === 12 && digits.startsWith('91')) {
    return {
      withCountryCode: digits,
      localOrIntl: hasPlus ? `+${digits}` : digits,
    };
  }

  return {
    withCountryCode: digits,
    localOrIntl: hasPlus && digits.length > 0 ? `+${digits}` : digits,
  };
}
