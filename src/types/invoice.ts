export type InvoiceStatus = "Paid" | "Pending" | "Draft";

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoicePaymentDetails {
  bankName?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifscCode?: string;
  upiId?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  clientAddress?: string;
  businessName?: string;
  businessPhone?: string;
  businessEmail?: string;
  businessAddress?: string;
  issueDate: string;
  dueDate: string;
  taxRate: number; // percentage e.g. 18 for 18% GST
  discountAmount?: number;
  status: InvoiceStatus;
  items: LineItem[];
  notes?: string;
  paymentDetails?: InvoicePaymentDetails;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
}
