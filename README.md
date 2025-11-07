# Payment System

Payment processing system for handling invoices, payments, and receipts. Built with TypeScript/Node.js.

## Overview

This system implements a complete billing workflow:
- **Invoice Generation**: Creates itemized bills with tax calculations (7% GST)
- **Payment Processing**: Handles multiple payment methods (cash, bank transfer) with support for partial payments and overpayments
- **Receipt Management**: Generates payment confirmations with payment allocation to invoice items

## Features

- Tax calculations (7% GST)
- Multiple payment methods (cash, bank transfer)
- Partial and overpayment handling
- Payment allocation to invoice items
- Input validation
- Edge case handling
- TypeScript
- Tests included

## Project Structure

```
/
├── src/
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces and enums
│   ├── invoice/
│   │   └── calculateInvoiceTotal.ts
│   ├── payment/
│   │   └── processPayment.ts
│   ├── receipt/
│   │   └── generateReceipt.ts
│   └── utils/
│       ├── validation.ts         # Input validation utilities
│       └── idGenerator.ts        # ID and reference number generation
├── tests/
│   ├── invoice.test.ts
│   ├── payment.test.ts
│   └── receipt.test.ts
├── examples/
│   └── usage.ts                  # Example usage demonstrations
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

## Usage

### Basic Invoice Calculation

```typescript
import { calculateInvoiceTotal } from './src/invoice/calculateInvoiceTotal';

const items = [
  { description: 'Monthly Fee', quantity: 1, unitPrice: 500.0, taxRate: 0.07 },
  { description: 'Activity Fee', quantity: 2, unitPrice: 25.5, taxRate: 0.07 },
];

const totals = calculateInvoiceTotal(items, 0.07);
// Returns: { subTotal: 551.00, totalTax: 38.57, total: 589.57 }
```

### Payment Processing

```typescript
import { processPayment } from './src/payment/processPayment';
import { InvoiceStatus } from './src/types';

const invoice: Invoice = {
  id: 'inv-001',
  invoiceNumber: 'INV-2024-001',
  invoiceDate: new Date(),
  items: [...],
  totalAmount: 1000.0,
  totalTax: 70.0,
  outstandingAmount: 1000.0,
  status: InvoiceStatus.PENDING,
};

// Process partial payment
const result = processPayment(invoice, 300.0, 'cash');
if (result.success) {
  console.log('Outstanding:', result.updatedInvoice?.outstandingAmount);
  console.log('Status:', result.updatedInvoice?.status);
}
```

### Receipt Generation

```typescript
import { generateReceipt } from './src/receipt/generateReceipt';

const receipt = generateReceipt(payment, invoice);
console.log('Receipt Number:', receipt.receiptNumber);
console.log('Total Paid:', receipt.totalPaid);
console.log('Remaining Balance:', receipt.remainingBalance);
```

## Running Tests

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate coverage report:

```bash
npm run test:coverage
```

## Running Examples

Build the project first:

```bash
npm run build
```

Then run examples:

```bash
npm run dev examples/usage.ts
```

Or using ts-node directly:

```bash
npx ts-node examples/usage.ts
```

## API

**calculateInvoiceTotal(items, taxRate)** - Calculates invoice totals. Takes array of items and tax rate, returns subTotal, totalTax, and total.

**processPayment(invoice, paymentAmount, paymentMethod)** - Processes a payment. Returns success status, payment object, updated invoice, and error if any.

**generateReceipt(payment, invoice)** - Generates receipt with payment allocation. Throws error if payment and invoice don't match.

## Design Decisions

I chose proportional allocation for payments - each invoice item gets paid proportionally based on its value. This keeps things simple and fair.

For overpayments, I allow negative outstanding amounts and set status to OVERPAID. This makes it clear when someone paid too much and keeps the data consistent.

Rounding is done to 2 decimal places using standard Math.round(). This is the usual way to handle currency and avoids floating point issues.

Invoice status updates automatically - PENDING when there's still money owed, PAID when it's zero, OVERPAID when negative. Cancelled invoices block all payments.

IDs are generated using timestamp + random string. Simple but works for this project. In production you'd probably want UUIDs or database sequences.

Reference numbers use format PAY-YYYYMMDD-XXXX and REC-YYYYMMDD-XXXX - easy to read and includes the date.

## Limitations

- No database - everything is in memory
- No payment history tracking - each payment is independent
- No refunds - overpayments are just tracked
- Single currency only
- No concurrency control
- Simple ID generation (might collide with high volume)
- Basic date handling (no timezone stuff)
- Fixed 7% GST tax rate

## Edge Cases

Handles zero amounts, negative amounts (rejected), very large numbers, multiple payments, overpayments, cancelled invoices, and invalid inputs.

## Tests

37 test cases covering all functions, edge cases, and validation. Run `npm run test:coverage` for details.

## Future Improvements

Could add database, payment history, refunds, multi-currency, different tax types, concurrency control, webhooks, and API endpoints.

## License

ISC

## Author

Sayyid Shalahuddin

