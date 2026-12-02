import { Invoice } from "@/types/invoice";

const INVOICES_STORAGE_KEY = "invoicemate_invoices_v1";
const AUTH_STORAGE_KEY = "invoicemate_auth_user_v1";

export const SAMPLE_INVOICES: Invoice[] = [
  {
    id: "inv-001",
    invoiceNumber: "INV-001",
    clientName: "Acme Digital Studio",
    clientEmail: "billing@acmedigital.in",
    issueDate: "2026-11-15",
    dueDate: "2026-11-30",
    taxRate: 18,
    status: "Paid",
    items: [
      { id: "li-1", description: "Website Development", quantity: 2, unitPrice: 5000 },
      { id: "li-2", description: "UI Design", quantity: 1, unitPrice: 3000 },
    ],
    notes: "Thank you for your business.",
  },
  {
    id: "inv-002",
    invoiceNumber: "INV-002",
    clientName: "FinEdge Solutions",
    clientEmail: "ap@finedge.co.in",
    issueDate: "2026-11-25",
    dueDate: "2026-12-10",
    taxRate: 18,
    status: "Pending",
    items: [
      { id: "li-3", description: "Next.js Dashboard Component Audit", quantity: 1, unitPrice: 12500 },
    ],
    notes: "Net 15 payment terms.",
  },
];

export function loadInvoices(): Invoice[] {
  if (typeof window === "undefined") return SAMPLE_INVOICES;
  try {
    const raw = window.localStorage.getItem(INVOICES_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(SAMPLE_INVOICES));
      return SAMPLE_INVOICES;
    }
    return JSON.parse(raw) as Invoice[];
  } catch {
    return SAMPLE_INVOICES;
  }
}

export function saveInvoices(invoices: Invoice[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
}

export function getAuthUser(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_STORAGE_KEY);
}

export function setAuthUser(email: string | null): void {
  if (typeof window === "undefined") return;
  if (email) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, email);
  } else {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}
