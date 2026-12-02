import { InvoiceTotals, LineItem } from "@/types/invoice";

/**
 * Calculates line item amount safely rounded to 2 decimal places.
 */
export function calculateLineAmount(quantity: number, unitPrice: number): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const safePrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0;
  return Math.round(safeQty * safePrice * 100) / 100;
}

/**
 * Computes subtotal, tax amount, and grand total across line items in O(n) time.
 */
export function calculateInvoiceTotals(
  items: LineItem[],
  taxRate: number = 0,
  discountAmount: number = 0
): InvoiceTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + calculateLineAmount(item.quantity, item.unitPrice),
    0
  );
  const safeDiscount = Number.isFinite(discountAmount) && discountAmount > 0
    ? Math.min(discountAmount, subtotal)
    : 0;
  const discountedSubtotal = Math.round((subtotal - safeDiscount) * 100) / 100;
  const safeTaxRate = Number.isFinite(taxRate) && taxRate >= 0 ? taxRate : 0;
  const taxAmount = Math.round(((discountedSubtotal * safeTaxRate) / 100) * 100) / 100;
  const grandTotal = Math.round((discountedSubtotal + taxAmount) * 100) / 100;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discountAmount: Math.round(safeDiscount * 100) / 100,
    taxAmount,
    grandTotal,
  };
}

export function formatCurrency(amount: number, currency: string = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
