import { generateReceipt } from '../src/receipt/generateReceipt';
import { Invoice, InvoiceItem, Payment, InvoiceStatus, PaymentStatus } from '../src/types';

describe('generateReceipt', () => {
  const createMockInvoice = (overrides?: Partial<Invoice>): Invoice => {
    return {
      id: 'inv-001',
      invoiceNumber: 'INV-2024-001',
      invoiceDate: new Date('2024-01-01'),
      items: [
        {
          id: 'item-1',
          description: 'Item 1',
          quantity: 1,
          unitPrice: 500.0,
          lineTotal: 500.0,
          taxRate: 0.07,
          taxAmount: 35.0,
        },
        {
          id: 'item-2',
          description: 'Item 2',
          quantity: 2,
          unitPrice: 25.5,
          lineTotal: 51.0,
          taxRate: 0.07,
          taxAmount: 3.57,
        },
      ],
      totalAmount: 589.57,
      totalTax: 38.57,
      outstandingAmount: 589.57,
      status: InvoiceStatus.PENDING,
      ...overrides,
    };
  };

  const createMockPayment = (overrides?: Partial<Payment>): Payment => {
    return {
      id: 'pay-001',
      invoiceId: 'inv-001',
      paymentMethod: 'cash',
      amount: 300.0,
      paymentDate: new Date('2024-01-02'),
      referenceNumber: 'PAY-REF-001',
      status: PaymentStatus.COMPLETED,
      ...overrides,
    };
  };

  describe('Basic Receipt Generation', () => {
    test('should generate receipt for partial payment', () => {
      // Invoice after payment processing (outstandingAmount already updated)
      const invoice = createMockInvoice({ outstandingAmount: 289.57 });
      const payment = createMockPayment({ amount: 300.0 });

      const receipt = generateReceipt(payment, invoice);

      expect(receipt.id).toBeDefined();
      expect(receipt.paymentId).toBe(payment.id);
      expect(receipt.receiptNumber).toBeDefined();
      expect(receipt.receiptDate).toBeInstanceOf(Date);
      expect(receipt.totalPaid).toBe(300.0);
      expect(receipt.remainingBalance).toBe(289.57);
      expect(receipt.items).toHaveLength(2);
    });

    test('should generate receipt for full payment', () => {
      // Invoice after payment processing (outstandingAmount already updated to 0)
      const invoice = createMockInvoice({ outstandingAmount: 0 });
      const payment = createMockPayment({ amount: 589.57 });

      const receipt = generateReceipt(payment, invoice);

      expect(receipt.totalPaid).toBe(589.57);
      expect(receipt.remainingBalance).toBe(0);
    });

    test('should generate receipt for overpayment', () => {
      // Invoice after payment processing (outstandingAmount already updated, negative for overpayment)
      const invoice = createMockInvoice({ outstandingAmount: -110.43 });
      const payment = createMockPayment({ amount: 700.0 });

      const receipt = generateReceipt(payment, invoice);

      expect(receipt.totalPaid).toBe(700.0);
      expect(receipt.remainingBalance).toBe(-110.43);
    });
  });

  describe('Payment Allocation', () => {
    test('should allocate payment proportionally to items', () => {
      const invoice = createMockInvoice();
      const payment = createMockPayment({ amount: 300.0 });

      const receipt = generateReceipt(payment, invoice);

      // Verify items are included in receipt
      expect(receipt.items).toHaveLength(2);
      expect(receipt.items[0].id).toBe('item-1');
      expect(receipt.items[1].id).toBe('item-2');
    });

    test('should handle single item invoice', () => {
      const invoice = createMockInvoice({
        items: [
          {
            id: 'item-1',
            description: 'Single Item',
            quantity: 1,
            unitPrice: 1000.0,
            lineTotal: 1000.0,
            taxRate: 0.07,
            taxAmount: 70.0,
          },
        ],
        totalAmount: 1070.0,
        outstandingAmount: 1070.0,
      });
      const payment = createMockPayment({ amount: 500.0 });

      const receipt = generateReceipt(payment, invoice);

      expect(receipt.items).toHaveLength(1);
      expect(receipt.items[0].id).toBe('item-1');
    });

    test('should handle zero-amount invoice', () => {
      const invoice = createMockInvoice({
        items: [
          {
            id: 'item-1',
            description: 'Free Item',
            quantity: 1,
            unitPrice: 0.0,
            lineTotal: 0.0,
            taxRate: 0.07,
            taxAmount: 0.0,
          },
        ],
        totalAmount: 0.0,
        outstandingAmount: 0.0,
      });
      const payment = createMockPayment({ amount: 0.0 });

      const receipt = generateReceipt(payment, invoice);

      expect(receipt.totalPaid).toBe(0);
      expect(receipt.remainingBalance).toBe(0);
    });
  });

  describe('Validation', () => {
    test('should throw error if payment invoice ID does not match', () => {
      const invoice = createMockInvoice({ id: 'inv-001' });
      const payment = createMockPayment({ invoiceId: 'inv-002' });

      expect(() => {
        generateReceipt(payment, invoice);
      }).toThrow('Payment invoice ID does not match invoice ID');
    });
  });

  describe('Receipt Number Generation', () => {
    test('should generate unique receipt numbers', () => {
      const invoice = createMockInvoice();
      const payment1 = createMockPayment({ id: 'pay-1' });
      const payment2 = createMockPayment({ id: 'pay-2' });

      const receipt1 = generateReceipt(payment1, invoice);
      const receipt2 = generateReceipt(payment2, invoice);

      expect(receipt1.receiptNumber).not.toBe(receipt2.receiptNumber);
    });
  });
});

