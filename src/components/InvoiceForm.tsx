"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Invoice,
  InvoicePaymentDetails,
  InvoiceStatus,
  LineItem,
} from "@/types/invoice";
import {
  calculateInvoiceTotals,
  calculateLineAmount,
  formatCurrency,
} from "@/lib/calculations";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
      .slice(6, 8)
      .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface InvoiceFormProps {
  nextNumber: string;
  onCreateInvoice: (invoice: Invoice) => void;
  onDraftChange?: (invoice: Invoice) => void;
}

export function InvoiceForm({
  nextNumber,
  onCreateInvoice,
  onDraftChange,
}: InvoiceFormProps) {
  const today = new Date().toISOString().split("T")[0];
  const [invoiceNumber, setInvoiceNumber] = useState(nextNumber);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [taxRate, setTaxRate] = useState<number>(18);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [status, setStatus] = useState<InvoiceStatus>("Pending");
  const [notes, setNotes] = useState("");
  const [paymentDetails, setPaymentDetails] = useState<InvoicePaymentDetails>({
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
    upiId: "",
  });
  const [error, setError] = useState<string | null>(null);

  const [items, setItems] = useState<LineItem[]>([
    { id: createId(), description: "", quantity: 1, unitPrice: 0 },
  ]);

  const totals = calculateInvoiceTotals(items, taxRate, discountAmount);
  const draftInvoice = useMemo<Invoice>(
    () => ({
      id: invoiceNumber.toLowerCase().replace(/[^a-z0-9-]/g, "-") || "draft-invoice",
      invoiceNumber,
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      businessName,
      businessPhone,
      businessEmail,
      businessAddress,
      issueDate,
      dueDate,
      taxRate,
      discountAmount,
      status,
      items,
      notes,
      paymentDetails,
    }),
    [
      invoiceNumber,
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      businessName,
      businessPhone,
      businessEmail,
      businessAddress,
      issueDate,
      dueDate,
      taxRate,
      discountAmount,
      status,
      items,
      notes,
      paymentDetails,
    ]
  );

  useEffect(() => {
    onDraftChange?.(draftInvoice);
  }, [onDraftChange, draftInvoice]);

  const addLineItem = () => {
    setItems((prev) => [
      ...prev,
      { id: createId(), description: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const removeLineItem = (id: string) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateItem = (
    id: string,
    field: keyof Omit<LineItem, "id">,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === "description") {
          return { ...item, description: String(value) };
        }
        const numVal = Number(value);
        return { ...item, [field]: Number.isNaN(numVal) ? 0 : numVal };
      })
    );
  };

  const updatePaymentDetail = (
    field: keyof InvoicePaymentDetails,
    value: string
  ) => {
    setPaymentDetails((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientName.trim()) {
      setError("Client name is required.");
      return;
    }
    const validItems = items.filter((i) => i.description.trim().length > 0);
    if (validItems.length === 0) {
      setError("Please add at least one line item with a description.");
      return;
    }

    const newInvoice: Invoice = {
      ...draftInvoice,
      id: invoiceNumber.toLowerCase().replace(/[^a-z0-9-]/g, "-") || createId(),
      invoiceNumber: invoiceNumber.trim(),
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim() || undefined,
      clientAddress: clientAddress.trim() || undefined,
      businessName: businessName.trim() || undefined,
      businessPhone: businessPhone.trim() || undefined,
      businessEmail: businessEmail.trim() || undefined,
      businessAddress: businessAddress.trim() || undefined,
      discountAmount,
      items: validItems,
      notes: notes.trim() || undefined,
      paymentDetails: Object.values(paymentDetails).some((value) => value?.trim())
        ? {
            bankName: paymentDetails.bankName?.trim() || undefined,
            accountHolderName:
              paymentDetails.accountHolderName?.trim() || undefined,
            accountNumber: paymentDetails.accountNumber?.trim() || undefined,
            ifscCode: paymentDetails.ifscCode?.trim() || undefined,
            upiId: paymentDetails.upiId?.trim() || undefined,
          }
        : undefined,
    };

    onCreateInvoice(newInvoice);
  };

  const fieldClass =
    "form-input mt-2";
  const labelClass = "block text-sm font-semibold text-slate-700";

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm"
    >
      <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-5 sm:px-7">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
          Invoice setup
        </p>
        <h2 className="mt-1 text-lg font-semibold text-slate-900">
          Add billing details
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Fill in the client and service details. Totals update automatically.
        </p>
      </div>

      <div className="space-y-8 p-5 sm:p-7">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
              01
            </span>
            <h3 className="font-semibold text-slate-900">Invoice details</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="invoice-number" className={labelClass}>Invoice number</label>
              <input
                id="invoice-number"
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="issue-date" className={labelClass}>Issue date</label>
              <input
                id="issue-date"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="due-date" className={labelClass}>Due date</label>
              <input
                id="due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="invoice-status" className={labelClass}>Status</label>
              <select
                id="invoice-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                className={fieldClass}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
              02
            </span>
            <h3 className="font-semibold text-slate-900">Client details</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="client-name" className={labelClass}>Client name</label>
              <input
                id="client-name"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Acme Corporation"
                required
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="client-email" className={labelClass}>Client email</label>
              <input
                id="client-email"
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="billing@client.com"
                className={fieldClass}
              />
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="client-phone" className={labelClass}>Client phone</label>
              <input
                id="client-phone"
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Optional"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="client-address" className={labelClass}>Billing address</label>
              <textarea
                id="client-address"
                rows={2}
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Street, city, postal code"
                className={fieldClass}
              />
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
                03
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">Your business details</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Optional details shown in the From section of your invoice.
                </p>
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="business-name" className={labelClass}>Business name</label>
              <input
                id="business-name"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="business-phone" className={labelClass}>Business phone</label>
              <input
                id="business-phone"
                type="tel"
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="business-email" className={labelClass}>Business email</label>
              <input
                id="business-email"
                type="email"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="business-address" className={labelClass}>Business address</label>
              <textarea
                id="business-address"
                rows={2}
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
                placeholder="Street, city, postal code"
                className={fieldClass}
              />
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
                04
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">Line items</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Add each product or service to this invoice.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addLineItem}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              <Plus className="h-4 w-4" /> Add item
            </button>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-300">
            <div className="hidden grid-cols-12 gap-3 border-b border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid">
              <span className="col-span-5">Description</span>
              <span className="col-span-2">Quantity</span>
              <span className="col-span-2">Unit price</span>
              <span className="col-span-2 text-right">Amount</span>
              <span className="col-span-1" aria-hidden="true" />
            </div>
            <div className="divide-y divide-slate-200">
              {items.map((item) => {
                const lineTotal = calculateLineAmount(item.quantity, item.unitPrice);
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 items-center gap-3 bg-white px-4 py-4"
                  >
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, "description", e.target.value)}
                      placeholder="Product or service"
                      aria-label="Item description"
                      className="form-input col-span-12 sm:col-span-5"
                    />
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, "quantity", e.target.value)}
                      aria-label="Quantity"
                      className="form-input col-span-4 sm:col-span-2"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(item.id, "unitPrice", e.target.value)}
                      aria-label="Unit price"
                      className="form-input col-span-4 sm:col-span-2"
                    />
                    <div className="col-span-3 text-right text-sm font-semibold text-slate-800 sm:col-span-2">
                      {formatCurrency(lineTotal)}
                    </div>
                    <div className="col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        disabled={items.length === 1}
                        className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                        title="Remove item"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
              05
            </span>
            <h3 className="font-semibold text-slate-900">Payment information</h3>
          </div>
          <details className="rounded-lg border border-slate-300">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Add optional bank or UPI details
            </summary>
            <div className="grid gap-4 border-t border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="payment-bank" className={labelClass}>Bank name</label>
                <input
                  id="payment-bank"
                  value={paymentDetails.bankName ?? ""}
                  onChange={(e) => updatePaymentDetail("bankName", e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="payment-holder" className={labelClass}>Account holder</label>
                <input
                  id="payment-holder"
                  value={paymentDetails.accountHolderName ?? ""}
                  onChange={(e) => updatePaymentDetail("accountHolderName", e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="payment-account" className={labelClass}>Account number</label>
                <input
                  id="payment-account"
                  value={paymentDetails.accountNumber ?? ""}
                  onChange={(e) => updatePaymentDetail("accountNumber", e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="payment-ifsc" className={labelClass}>IFSC code</label>
                <input
                  id="payment-ifsc"
                  value={paymentDetails.ifscCode ?? ""}
                  onChange={(e) => updatePaymentDetail("ifscCode", e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="payment-upi" className={labelClass}>UPI ID</label>
                <input
                  id="payment-upi"
                  value={paymentDetails.upiId ?? ""}
                  onChange={(e) => updatePaymentDetail("upiId", e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
          </details>
        </section>

        <section className="grid gap-5 border-t border-slate-200 pt-7 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="max-w-[200px]">
                <label htmlFor="tax-rate" className={labelClass}>Tax rate (%)</label>
                <input
                  id="tax-rate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                  className={fieldClass}
                />
              </div>
              <div className="max-w-[240px]">
                <label htmlFor="discount-amount" className={labelClass}>Discount (INR)</label>
                <input
                  id="discount-amount"
                  type="number"
                  min={0}
                  max={totals.subtotal}
                  step="0.01"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Number(e.target.value) || 0)}
                  className={fieldClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="invoice-notes" className={labelClass}>Notes (optional)</label>
              <textarea
                id="invoice-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add payment instructions or a short note"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="h-fit overflow-hidden rounded-lg border border-slate-300">
            <div className="space-y-3 bg-white p-5 text-sm">
              <div className="flex justify-between gap-4 text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium text-slate-800">{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between gap-4 text-slate-600">
                  <span>Discount</span>
                  <span className="font-medium text-slate-800">-{formatCurrency(totals.discountAmount)}</span>
                </div>
              )}
              {taxRate > 0 && (
                <div className="flex justify-between gap-4 text-slate-600">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-medium text-slate-800">{formatCurrency(totals.taxAmount)}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-300 bg-blue-50 px-5 py-4 font-bold text-[#174f86]">
              <span>Total</span>
              <span>{formatCurrency(totals.grandTotal)}</span>
            </div>
          </div>
        </section>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <p className="text-xs text-slate-500">Review details before generating the invoice.</p>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-100"
        >
          Save and generate invoice
        </button>
      </div>
    </form>
  );
}
