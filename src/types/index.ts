export type PaymentMethod = 'cash' | 'bank transfer';

export enum InvoiceStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERPAID = 'overpaid',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  COMPLETED = 'completed',
  FAILED = 'failed',
}
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  taxRate: number;
  taxAmount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: Date;
  items: InvoiceItem[];
  totalAmount: number;
  totalTax: number;
  outstandingAmount: number;
  status: InvoiceStatus;
}

export interface Payment {
  id: string;
  invoiceId: string;
  paymentMethod: PaymentMethod;
  amount: number;
  paymentDate: Date;
  referenceNumber: string;
  status: PaymentStatus;
}

export interface Receipt {
  id: string;
  paymentId: string;
  receiptNumber: string;
  receiptDate: Date;
  totalPaid: number;
  remainingBalance: number;
  items: InvoiceItem[];
}

export interface InvoiceTotals {
  subTotal: number;
  totalTax: number;
  total: number;
}

export interface PaymentResult {
  success: boolean;
  payment?: Payment;
  updatedInvoice?: Invoice;
  error?: string;
  overpaymentAmount?: number;
}

