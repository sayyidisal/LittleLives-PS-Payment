import { processPayment } from '../src/payment/processPayment';
import { Invoice, InvoiceStatus, PaymentMethod } from '../src/types';

describe('processPayment', () => {
  const createMockInvoice = (overrides?: Partial<Invoice>): Invoice => {
    return {
      id: 'inv-001',
      invoiceNumber: 'INV-2024-001',
      invoiceDate: new Date('2024-01-01'),
      items: [
        {
          id: 'item-1',
          description: 'Test Item',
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
      ...overrides,
    };
  };

  describe('Basic Payment Processing', () => {
    test('should process partial payment correctly', () => {
      const invoice = createMockInvoice({ outstandingAmount: 1000.0 });
      const result = processPayment(invoice, 300.0, 'cash');

      expect(result.success).toBe(true);
      expect(result.payment).toBeDefined();
      expect(result.payment?.amount).toBe(300.0);
      expect(result.payment?.paymentMethod).toBe('cash');
      expect(result.updatedInvoice?.outstandingAmount).toBe(700.0);
      expect(result.updatedInvoice?.status).toBe(InvoiceStatus.PENDING);
    });

    test('should process full payment correctly', () => {
      const invoice = createMockInvoice({ outstandingAmount: 1000.0 });
      const result = processPayment(invoice, 1000.0, 'bank transfer');

      expect(result.success).toBe(true);
      expect(result.updatedInvoice?.outstandingAmount).toBe(0);
      expect(result.updatedInvoice?.status).toBe(InvoiceStatus.PAID);
    });

    test('should handle overpayment scenario', () => {
      const invoice = createMockInvoice({ outstandingAmount: 1000.0 });
      const result = processPayment(invoice, 750.0, 'bank transfer');

      expect(result.success).toBe(true);
      expect(result.updatedInvoice?.outstandingAmount).toBe(250.0);
      expect(result.updatedInvoice?.status).toBe(InvoiceStatus.PENDING);

      // Second payment causing overpayment
      const result2 = processPayment(result.updatedInvoice!, 750.0, 'cash');

      expect(result2.success).toBe(true);
      expect(result2.updatedInvoice?.outstandingAmount).toBe(-500.0);
      expect(result2.updatedInvoice?.status).toBe(InvoiceStatus.OVERPAID);
      expect(result2.overpaymentAmount).toBe(500.0);
    });

    test('should handle multiple payments for same invoice', () => {
      let invoice = createMockInvoice({ outstandingAmount: 1000.0 });

      // First payment
      const result1 = processPayment(invoice, 300.0, 'cash');
      expect(result1.success).toBe(true);
      expect(result1.updatedInvoice?.outstandingAmount).toBe(700.0);

      // Second payment
      const result2 = processPayment(result1.updatedInvoice!, 400.0, 'bank transfer');
      expect(result2.success).toBe(true);
      expect(result2.updatedInvoice?.outstandingAmount).toBe(300.0);

      // Third payment
      const result3 = processPayment(result2.updatedInvoice!, 300.0, 'cash');
      expect(result3.success).toBe(true);
      expect(result3.updatedInvoice?.outstandingAmount).toBe(0);
      expect(result3.updatedInvoice?.status).toBe(InvoiceStatus.PAID);
    });
  });

  describe('Edge Cases', () => {
    test('should handle zero-amount invoice payment', () => {
      const invoice = createMockInvoice({ outstandingAmount: 0 });
      const result = processPayment(invoice, 100.0, 'cash');

      expect(result.success).toBe(true);
      expect(result.updatedInvoice?.outstandingAmount).toBe(-100.0);
      expect(result.updatedInvoice?.status).toBe(InvoiceStatus.OVERPAID);
      expect(result.overpaymentAmount).toBe(100.0);
    });

    test('should handle very large payment amounts', () => {
      const invoice = createMockInvoice({ outstandingAmount: 1000.0 });
      const result = processPayment(invoice, 999999999.99, 'bank transfer');

      expect(result.success).toBe(true);
      expect(result.updatedInvoice?.outstandingAmount).toBe(-999998999.99);
      expect(result.updatedInvoice?.status).toBe(InvoiceStatus.OVERPAID);
    });

    test('should handle payment on already overpaid invoice', () => {
      const invoice = createMockInvoice({
        outstandingAmount: -50.0,
        status: InvoiceStatus.OVERPAID,
      });
      const result = processPayment(invoice, 100.0, 'cash');

      expect(result.success).toBe(true);
      expect(result.updatedInvoice?.outstandingAmount).toBe(-150.0);
      expect(result.updatedInvoice?.status).toBe(InvoiceStatus.OVERPAID);
      expect(result.overpaymentAmount).toBe(100.0);
    });
  });

  describe('Validation', () => {
    test('should reject payment for cancelled invoice', () => {
      const invoice = createMockInvoice({ status: InvoiceStatus.CANCELLED });
      const result = processPayment(invoice, 100.0, 'cash');

      expect(result.success).toBe(false);
      expect(result.error).toContain('cancelled');
    });

    test('should reject zero payment amount', () => {
      const invoice = createMockInvoice();
      const result = processPayment(invoice, 0, 'cash');

      expect(result.success).toBe(false);
      expect(result.error).toContain('greater than 0');
    });

    test('should reject negative payment amount', () => {
      const invoice = createMockInvoice();
      const result = processPayment(invoice, -100.0, 'cash');

      expect(result.success).toBe(false);
      expect(result.error).toContain('greater than 0');
    });

    test('should reject invalid payment method', () => {
      const invoice = createMockInvoice();
      const result = processPayment(invoice, 100.0, 'credit card' as PaymentMethod);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid payment method');
    });

    test('should reject invoice with missing ID', () => {
      const invoice = createMockInvoice({ id: '' });
      const result = processPayment(invoice, 100.0, 'cash');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invoice ID is required');
    });

    test('should reject invoice with missing invoice number', () => {
      const invoice = createMockInvoice({ invoiceNumber: '' });
      const result = processPayment(invoice, 100.0, 'cash');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invoice number is required');
    });

    test('should reject invoice with empty items', () => {
      const invoice = createMockInvoice({ items: [] });
      const result = processPayment(invoice, 100.0, 'cash');

      expect(result.success).toBe(false);
      expect(result.error).toContain('at least one item');
    });
  });

  describe('Payment Record Generation', () => {
    test('should generate payment with correct fields', () => {
      const invoice = createMockInvoice();
      const result = processPayment(invoice, 500.0, 'bank transfer');

      expect(result.payment).toBeDefined();
      expect(result.payment?.id).toBeDefined();
      expect(result.payment?.invoiceId).toBe(invoice.id);
      expect(result.payment?.amount).toBe(500.0);
      expect(result.payment?.paymentMethod).toBe('bank transfer');
      expect(result.payment?.paymentDate).toBeInstanceOf(Date);
      expect(result.payment?.referenceNumber).toBeDefined();
      expect(result.payment?.status).toBeDefined();
    });
  });
});

