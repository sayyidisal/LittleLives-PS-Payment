import { InvoiceItem, InvoiceTotals } from '../types';
import { roundToTwoDecimals, validateInvoiceItemInput } from '../utils/validation';
export function calculateInvoiceTotal(
  items: Omit<InvoiceItem, 'id' | 'lineTotal' | 'taxAmount'>[],
  taxRate: number
): InvoiceTotals {
  // Validate tax rate
  if (typeof taxRate !== 'number' || isNaN(taxRate) || taxRate < 0) {
    throw new Error('Tax rate must be a non-negative number');
  }

  // Validate items array
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Items array must contain at least one item');
  }

  let subTotal = 0;
  let totalTax = 0;

  for (const item of items) {
    const validation = validateInvoiceItemInput({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    });

    if (!validation.valid) {
      throw new Error(`Invalid item: ${validation.error}`);
    }

    const lineTotal = roundToTwoDecimals(item.quantity * item.unitPrice);
    const itemTaxRate = item.taxRate !== undefined ? item.taxRate : taxRate;
    const taxAmount = roundToTwoDecimals(lineTotal * itemTaxRate);

    subTotal = roundToTwoDecimals(subTotal + lineTotal);
    totalTax = roundToTwoDecimals(totalTax + taxAmount);
  }
  const total = roundToTwoDecimals(subTotal + totalTax);

  return {
    subTotal,
    totalTax,
    total,
  };
}

