import { calculateInvoiceTotal } from '../src/invoice/calculateInvoiceTotal';
import { InvoiceItem } from '../src/types';

describe('calculateInvoiceTotal', () => {
  describe('Basic Invoice Calculation', () => {
    test('should calculate totals correctly for basic scenario', () => {
      const items = [
        { description: 'Monthly Fee', quantity: 1, unitPrice: 500.0, taxRate: 0.07 },
        { description: 'Activity Fee', quantity: 2, unitPrice: 25.5, taxRate: 0.07 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      expect(result.subTotal).toBe(551.0);
      expect(result.totalTax).toBe(38.57);
      expect(result.total).toBe(589.57);
    });

    test('should handle single item invoice', () => {
      const items = [
        { description: 'Single Item', quantity: 1, unitPrice: 100.0, taxRate: 0.07 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      expect(result.subTotal).toBe(100.0);
      expect(result.totalTax).toBe(7.0);
      expect(result.total).toBe(107.0);
    });

    test('should handle zero tax rate', () => {
      const items = [
        { description: 'Item', quantity: 1, unitPrice: 100.0, taxRate: 0 },
      ];

      const result = calculateInvoiceTotal(items, 0);

      expect(result.subTotal).toBe(100.0);
      expect(result.totalTax).toBe(0);
      expect(result.total).toBe(100.0);
    });
  });

  describe('Edge Cases', () => {
    test('should handle zero-amount invoice', () => {
      const items = [
        { description: 'Free Item', quantity: 1, unitPrice: 0.0, taxRate: 0.07 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      expect(result.subTotal).toBe(0);
      expect(result.totalTax).toBe(0);
      expect(result.total).toBe(0);
    });

    test('should handle zero quantity', () => {
      const items = [
        { description: 'Item', quantity: 0, unitPrice: 100.0, taxRate: 0.07 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      expect(result.subTotal).toBe(0);
      expect(result.totalTax).toBe(0);
      expect(result.total).toBe(0);
    });

    test('should handle very large amounts', () => {
      const items = [
        { description: 'Large Item', quantity: 1000000, unitPrice: 999999.99, taxRate: 0.07 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      expect(result.subTotal).toBe(999999990000);
      expect(result.totalTax).toBe(69999999300);
      expect(result.total).toBe(1069999989300);
    });

    test('should handle decimal quantities and prices', () => {
      const items = [
        { description: 'Decimal Item', quantity: 2.5, unitPrice: 33.33, taxRate: 0.07 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      // Note: 2.5 * 33.33 = 83.32499999999999 due to floating point precision
      // So rounded to 2 decimals = 83.32
      expect(result.subTotal).toBe(83.32);
      expect(result.totalTax).toBe(5.83);
      expect(result.total).toBe(89.15);
    });

    test('should use item-specific tax rate when provided', () => {
      const items = [
        { description: 'Item 1', quantity: 1, unitPrice: 100.0, taxRate: 0.05 },
        { description: 'Item 2', quantity: 1, unitPrice: 100.0, taxRate: 0.1 },
      ];

      const result = calculateInvoiceTotal(items, 0.07);

      expect(result.subTotal).toBe(200.0);
      expect(result.totalTax).toBe(15.0); // 5 + 10
      expect(result.total).toBe(215.0);
    });
  });

  describe('Validation', () => {
    test('should throw error for empty items array', () => {
      expect(() => {
        calculateInvoiceTotal([], 0.07);
      }).toThrow('Items array must contain at least one item');
    });

    test('should throw error for invalid tax rate (negative)', () => {
      const items = [{ description: 'Item', quantity: 1, unitPrice: 100.0, taxRate: 0.07 }];

      expect(() => {
        calculateInvoiceTotal(items, -0.1);
      }).toThrow('Tax rate must be a non-negative number');
    });

    test('should throw error for invalid tax rate (NaN)', () => {
      const items = [{ description: 'Item', quantity: 1, unitPrice: 100.0, taxRate: 0.07 }];

      expect(() => {
        calculateInvoiceTotal(items, NaN);
      }).toThrow('Tax rate must be a non-negative number');
    });

    test('should throw error for missing description', () => {
      const items = [{ description: '', quantity: 1, unitPrice: 100.0, taxRate: 0.07 }];

      expect(() => {
        calculateInvoiceTotal(items, 0.07);
      }).toThrow('Invalid item: Item description is required');
    });

    test('should throw error for negative quantity', () => {
      const items = [{ description: 'Item', quantity: -1, unitPrice: 100.0, taxRate: 0.07 }];

      expect(() => {
        calculateInvoiceTotal(items, 0.07);
      }).toThrow('Invalid item: Quantity must be a positive number');
    });

    test('should throw error for negative unit price', () => {
      const items = [{ description: 'Item', quantity: 1, unitPrice: -100.0, taxRate: 0.07 }];

      expect(() => {
        calculateInvoiceTotal(items, 0.07);
      }).toThrow('Invalid item: Unit price must be a positive number');
    });
  });
});

