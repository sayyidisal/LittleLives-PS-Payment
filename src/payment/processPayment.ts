import {
  Invoice,
  Payment,
  PaymentMethod,
  PaymentResult,
  PaymentStatus,
  InvoiceStatus,
} from '../types';
import { validateInvoice, isStrictlyPositive, roundToTwoDecimals } from '../utils/validation';
import { generateId, generatePaymentReferenceNumber } from '../utils/idGenerator';
export function processPayment(
  invoice: Invoice,
  paymentAmount: number,
  paymentMethod: PaymentMethod
): PaymentResult {
  // Validate invoice
  const invoiceValidation = validateInvoice(invoice);
  if (!invoiceValidation.valid) {
    return {
      success: false,
      error: invoiceValidation.error,
    };
  }

  // Validate payment amount
  if (!isStrictlyPositive(paymentAmount)) {
    return {
      success: false,
      error: 'Payment amount must be greater than 0',
    };
  }

  // Validate payment method
  if (paymentMethod !== 'cash' && paymentMethod !== 'bank transfer') {
    return {
      success: false,
      error: 'Invalid payment method. Must be "cash" or "bank transfer"',
    };
  }

  if (invoice.outstandingAmount <= 0 && paymentAmount > 0) {
    const overpaymentAmount = roundToTwoDecimals(paymentAmount);
    
    // Create payment record
    const payment: Payment = {
      id: generateId(),
      invoiceId: invoice.id,
      paymentMethod,
      amount: paymentAmount,
      paymentDate: new Date(),
      referenceNumber: generatePaymentReferenceNumber(),
      status: PaymentStatus.COMPLETED,
    };

    // Update invoice with overpayment
    const updatedInvoice: Invoice = {
      ...invoice,
      outstandingAmount: roundToTwoDecimals(invoice.outstandingAmount - paymentAmount),
      status: InvoiceStatus.OVERPAID,
    };

    return {
      success: true,
      payment,
      updatedInvoice,
      overpaymentAmount,
    };
  }

  const newOutstandingAmount = roundToTwoDecimals(invoice.outstandingAmount - paymentAmount);

  let newStatus: InvoiceStatus = invoice.status;
  let overpaymentAmount: number | undefined;

  if (newOutstandingAmount < 0) {
    newStatus = InvoiceStatus.OVERPAID;
    overpaymentAmount = Math.abs(newOutstandingAmount);
  } else if (newOutstandingAmount === 0) {
    newStatus = InvoiceStatus.PAID;
  } else {
    newStatus = InvoiceStatus.PENDING;
  }
  const payment: Payment = {
    id: generateId(),
    invoiceId: invoice.id,
    paymentMethod,
    amount: paymentAmount,
    paymentDate: new Date(),
    referenceNumber: generatePaymentReferenceNumber(),
    status: PaymentStatus.COMPLETED,
  };

  // Update invoice
  const updatedInvoice: Invoice = {
    ...invoice,
    outstandingAmount: newOutstandingAmount,
    status: newStatus,
  };

  return {
    success: true,
    payment,
    updatedInvoice,
    overpaymentAmount,
  };
}

