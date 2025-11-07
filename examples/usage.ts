import { calculateInvoiceTotal } from '../src/invoice/calculateInvoiceTotal';
import { processPayment } from '../src/payment/processPayment';
import { generateReceipt } from '../src/receipt/generateReceipt';
import {
  Invoice,
  InvoiceItem,
  InvoiceStatus,
  PaymentMethod,
} from '../src/types';
import { generateId } from '../src/utils/idGenerator';

console.log('=== Payment System Examples ===\n');

// Example 1: Basic Invoice Calculation
console.log('Example 1: Basic Invoice Calculation');
console.log('-----------------------------------');

const items = [
  { description: 'Monthly Fee', quantity: 1, unitPrice: 500.0, taxRate: 0.07 },
  { description: 'Activity Fee', quantity: 2, unitPrice: 25.5, taxRate: 0.07 },
];

const totals = calculateInvoiceTotal(items, 0.07);
console.log('Items:', items);
console.log('SubTotal:', totals.subTotal);
console.log('Tax (7%):', totals.totalTax);
console.log('Total:', totals.total);
console.log('Expected: SubTotal=551.00, Tax=38.57, Total=589.57\n');

// Example 2: Create Invoice and Process Payments
console.log('Example 2: Payment Processing Flow');
console.log('-----------------------------------');

// Create invoice items with calculated totals
const invoiceItems: InvoiceItem[] = [
  {
    id: generateId(),
    description: 'Monthly Fee',
    quantity: 1,
    unitPrice: 500.0,
    lineTotal: 500.0,
    taxRate: 0.07,
    taxAmount: 35.0,
  },
  {
    id: generateId(),
    description: 'Activity Fee',
    quantity: 2,
    unitPrice: 25.5,
    lineTotal: 51.0,
    taxRate: 0.07,
    taxAmount: 3.57,
  },
];

// Create invoice
let invoice: Invoice = {
  id: generateId(),
  invoiceNumber: 'INV-2024-001',
  invoiceDate: new Date(),
  items: invoiceItems,
  totalAmount: 589.57,
  totalTax: 38.57,
  outstandingAmount: 589.57,
  status: InvoiceStatus.PENDING,
};

console.log('Initial Invoice:');
console.log('  Invoice Number:', invoice.invoiceNumber);
console.log('  Total Amount:', invoice.totalAmount);
console.log('  Outstanding Amount:', invoice.outstandingAmount);
console.log('  Status:', invoice.status);

// First payment (partial)
console.log('\nProcessing Payment 1: 300.00 (cash)');
const payment1Result = processPayment(invoice, 300.0, 'cash');
if (payment1Result.success && payment1Result.updatedInvoice && payment1Result.payment) {
  invoice = payment1Result.updatedInvoice;
  console.log('  Payment Reference:', payment1Result.payment.referenceNumber);
  console.log('  Payment Amount:', payment1Result.payment.amount);
  console.log('  Outstanding Amount:', invoice.outstandingAmount);
  console.log('  Status:', invoice.status);

  // Generate receipt
  const receipt1 = generateReceipt(payment1Result.payment, invoice);
  console.log('  Receipt Number:', receipt1.receiptNumber);
  console.log('  Total Paid:', receipt1.totalPaid);
  console.log('  Remaining Balance:', receipt1.remainingBalance);
}

// Second payment (causing overpayment)
console.log('\nProcessing Payment 2: 750.00 (bank transfer)');
const payment2Result = processPayment(invoice, 750.0, 'bank transfer');
if (payment2Result.success && payment2Result.updatedInvoice && payment2Result.payment) {
  invoice = payment2Result.updatedInvoice;
  console.log('  Payment Reference:', payment2Result.payment.referenceNumber);
  console.log('  Payment Amount:', payment2Result.payment.amount);
  console.log('  Outstanding Amount:', invoice.outstandingAmount);
  console.log('  Status:', invoice.status);
  if (payment2Result.overpaymentAmount) {
    console.log('  Overpayment Amount:', payment2Result.overpaymentAmount);
  }

  // Generate receipt
  const receipt2 = generateReceipt(payment2Result.payment, invoice);
  console.log('  Receipt Number:', receipt2.receiptNumber);
  console.log('  Total Paid:', receipt2.totalPaid);
  console.log('  Remaining Balance:', receipt2.remainingBalance);
}

// Example 3: Edge Cases
console.log('\n\nExample 3: Edge Cases');
console.log('-----------------------------------');

// Zero-amount invoice
console.log('\n3.1: Zero-amount Invoice');
const zeroItems = [
  { description: 'Free Item', quantity: 1, unitPrice: 0.0, taxRate: 0.07 },
];
const zeroTotals = calculateInvoiceTotal(zeroItems, 0.07);
console.log('  Total:', zeroTotals.total);

// Very large amounts
console.log('\n3.2: Very Large Amounts');
const largeItems = [
  { description: 'Large Item', quantity: 1000000, unitPrice: 999999.99, taxRate: 0.07 },
];
const largeTotals = calculateInvoiceTotal(largeItems, 0.07);
console.log('  SubTotal:', largeTotals.subTotal);
console.log('  Total:', largeTotals.total);

// Multiple payments for same invoice
console.log('\n3.3: Multiple Payments');
let multiInvoice: Invoice = {
  id: generateId(),
  invoiceNumber: 'INV-2024-002',
  invoiceDate: new Date(),
  items: [
    {
      id: generateId(),
      description: 'Service Fee',
      quantity: 1,
      unitPrice: 1000.0,
      lineTotal: 1000.0,
      taxRate: 0.07,
      taxAmount: 70.0,
    },
  ],
  totalAmount: 1070.0,
  totalTax: 70.0,
  outstandingAmount: 1000.0,
  status: InvoiceStatus.PENDING,
};

const payments = [300.0, 400.0, 300.0];
payments.forEach((amount, index) => {
  const result = processPayment(multiInvoice, amount, 'cash');
  if (result.success && result.updatedInvoice) {
    multiInvoice = result.updatedInvoice;
    console.log(`  Payment ${index + 1}: ${amount} → Outstanding: ${multiInvoice.outstandingAmount}, Status: ${multiInvoice.status}`);
  }
});

console.log('\n=== Examples Complete ===');

