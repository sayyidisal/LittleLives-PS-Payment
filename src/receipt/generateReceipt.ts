import { Invoice, InvoiceItem, Payment, Receipt } from '../types';
import { roundToTwoDecimals } from '../utils/validation';
import { generateId, generateReceiptNumber } from '../utils/idGenerator';
function allocatePaymentToItems(
  items: InvoiceItem[],
  paymentAmount: number,
  invoiceTotal: number
): InvoiceItem[] {
  if (invoiceTotal === 0) {
    // If invoice total is 0, return items as-is
    return items;
  }

  const allocatedItems: InvoiceItem[] = [];
  let remainingPayment = paymentAmount;
  let allocatedTotal = 0;

  // Allocate payment proportionally to each item
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const itemTotal = item.lineTotal + item.taxAmount;
    
    let allocatedAmount: number;
    
    if (i === items.length - 1) {
      // Last item gets remaining amount to avoid rounding errors
      allocatedAmount = remainingPayment;
    } else {
      // Calculate proportional allocation
      const proportion = itemTotal / invoiceTotal;
      allocatedAmount = roundToTwoDecimals(paymentAmount * proportion);
      remainingPayment = roundToTwoDecimals(remainingPayment - allocatedAmount);
    }

    allocatedTotal = roundToTwoDecimals(allocatedTotal + allocatedAmount);

    allocatedItems.push({
      ...item,
    });
  }

  return allocatedItems;
}

export function generateReceipt(
  payment: Payment,
  invoice: Invoice
): Receipt {
  // Validate payment and invoice match
  if (payment.invoiceId !== invoice.id) {
    throw new Error('Payment invoice ID does not match invoice ID');
  }

  const remainingBalance = roundToTwoDecimals(invoice.outstandingAmount);
  const allocatedItems = allocatePaymentToItems(
    invoice.items,
    payment.amount,
    invoice.totalAmount
  );

  // Generate receipt
  const receipt: Receipt = {
    id: generateId(),
    paymentId: payment.id,
    receiptNumber: generateReceiptNumber(),
    receiptDate: new Date(),
    totalPaid: payment.amount,
    remainingBalance,
    items: allocatedItems,
  };

  return receipt;
}

