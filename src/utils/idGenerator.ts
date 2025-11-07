let receiptCounter = 0;
let paymentCounter = 0;

export function generateReceiptNumber(): string {
  receiptCounter++;
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const counter = String(receiptCounter).padStart(4, '0');
  return `REC-${year}${month}${day}-${counter}`;
}

export function generatePaymentReferenceNumber(): string {
  paymentCounter++;
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const counter = String(paymentCounter).padStart(4, '0');
  return `PAY-${year}${month}${day}-${counter}`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

