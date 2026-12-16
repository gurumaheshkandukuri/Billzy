import {
  formatBillDate,
  formatCurrency,
  sanitizePhoneForIndia,
  type SupportedLocale,
} from './formatters';

export interface BillReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface BillReceiptParams {
  businessName: string;
  businessPhone: string;
  businessAddress?: string | null;
  billNumber: number | string;
  date: string;
  customerName: string;
  items: BillReceiptItem[];
  totalAmount: number;
  currencySymbol?: string;
  locale?: SupportedLocale;
}

const DIVIDER = '--------------------------------';

/**
 * Formats quantity cleanly (integer when whole, up to 2 decimals otherwise).
 */
function formatQuantity(qty: number): string {
  if (!Number.isFinite(qty)) {
    return '0';
  }
  return Number.isInteger(qty) ? String(qty) : qty.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * Builds a clean, plain-text bill receipt (no emojis) suitable for WhatsApp and SMS.
 */
export function buildBillReceiptText(params: BillReceiptParams): string {
  const {
    businessName,
    businessPhone,
    businessAddress,
    billNumber,
    date,
    customerName,
    items,
    totalAmount,
    currencySymbol = '₹',
    locale = 'en',
  } = params;

  const lines: string[] = [
    'BILL RECEIPT',
    businessName.trim(),
    `Ph: ${businessPhone.trim()}`,
  ];

  const trimmedAddress = businessAddress?.trim();
  if (trimmedAddress) {
    lines.push(trimmedAddress);
  }

  lines.push(
    DIVIDER,
    `Bill No: #${billNumber}`,
    `Date: ${formatBillDate(date, locale)}`,
    `Customer: ${customerName.trim()}`,
    DIVIDER,
    'Items:'
  );

  items.forEach((item, index) => {
    const qtyText = formatQuantity(item.quantity);
    const unitPriceText = formatCurrency(item.unitPrice, currencySymbol);
    const lineTotalText = formatCurrency(item.lineTotal, currencySymbol);

    lines.push(`${index + 1}. ${item.name.trim()}`);
    lines.push(`   ${qtyText} x ${unitPriceText} = ${lineTotalText}`);
  });

  lines.push(
    DIVIDER,
    `TOTAL: ${formatCurrency(totalAmount, currencySymbol)}`,
    DIVIDER,
    'Thank you for your business!'
  );

  return lines.join('\n');
}

/**
 * Builds a client-side WhatsApp deep link with a prefilled receipt message.
 */
export function buildWhatsAppShareUrl(phone: string, receiptText: string): string {
  const { withCountryCode } = sanitizePhoneForIndia(phone);
  return `https://wa.me/${withCountryCode}?text=${encodeURIComponent(receiptText)}`;
}

/**
 * Builds a client-side native SMS URI with a prefilled receipt body.
 */
export function buildSmsShareUrl(phone: string, receiptText: string): string {
  const { localOrIntl } = sanitizePhoneForIndia(phone);
  return `sms:${localOrIntl}?body=${encodeURIComponent(receiptText)}`;
}
