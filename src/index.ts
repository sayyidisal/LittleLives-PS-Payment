/**
 * Main Entry Point
 * Exports all public APIs
 */

export { calculateInvoiceTotal } from './invoice/calculateInvoiceTotal';
export { processPayment } from './payment/processPayment';
export { generateReceipt } from './receipt/generateReceipt';

export * from './types';
export { generateId, generateReceiptNumber, generatePaymentReferenceNumber } from './utils/idGenerator';
export {
  isPositiveNumber,
  isStrictlyPositive,
  isValidDate,
  roundToTwoDecimals,
  validateInvoiceItemInput,
  validateInvoice,
} from './utils/validation';

