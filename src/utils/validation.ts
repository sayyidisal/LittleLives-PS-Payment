import { Invoice, InvoiceStatus } from '../types';

export function isPositiveNumber(value: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value >= 0;
}

export function isStrictlyPositive(value: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value > 0;
}

export function isValidDate(date: Date): boolean {
  return date instanceof Date && !isNaN(date.getTime());
}

export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function validateInvoiceItemInput(item: {
  description: string;
  quantity: number;
  unitPrice: number;
}): { valid: boolean; error?: string } {
  if (!item.description || item.description.trim() === '') {
    return { valid: false, error: 'Item description is required' };
  }

  if (!isPositiveNumber(item.quantity)) {
    return { valid: false, error: 'Quantity must be a positive number' };
  }

  if (!isPositiveNumber(item.unitPrice)) {
    return { valid: false, error: 'Unit price must be a positive number' };
  }

  return { valid: true };
}

export function validateInvoice(invoice: Invoice): { valid: boolean; error?: string } {
  if (!invoice.id || invoice.id.trim() === '') {
    return { valid: false, error: 'Invoice ID is required' };
  }

  if (!invoice.invoiceNumber || invoice.invoiceNumber.trim() === '') {
    return { valid: false, error: 'Invoice number is required' };
  }

  if (!isValidDate(invoice.invoiceDate)) {
    return { valid: false, error: 'Invalid invoice date' };
  }

  if (!Array.isArray(invoice.items) || invoice.items.length === 0) {
    return { valid: false, error: 'Invoice must have at least one item' };
  }

  if (invoice.status === InvoiceStatus.CANCELLED) {
    return { valid: false, error: 'Cannot process payment for cancelled invoice' };
  }

  return { valid: true };
}

