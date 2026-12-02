"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { InvoiceForm } from "@/components/InvoiceForm";
import { Invoice } from "@/types/invoice";
import { getAuthUser, loadInvoices, saveInvoices } from "@/lib/storage";
import { InvoiceTemplate } from "@/components/InvoiceTemplate";

export default function NewInvoicePage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [invoicesLoaded, setInvoicesLoaded] = useState(false);
  const [draftInvoice, setDraftInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    setInvoices(loadInvoices());
    setUserEmail(getAuthUser());
    setInvoicesLoaded(true);
  }, []);

  const latestNumber = invoices.reduce((latest, invoice) => {
    const match = /^INV-(\d+)$/i.exec(invoice.invoiceNumber);
    return match ? Math.max(latest, Number(match[1])) : latest;
  }, 0);
  const nextNumber = `INV-${String(latestNumber + 1).padStart(3, "0")}`;

  const handleCreateInvoice = (newInvoice: Invoice) => {
    const updated = [newInvoice, ...invoices];
    saveInvoices(updated);
    router.push(`/invoices/${newInvoice.id}`);
  };

  return (
    <div className="min-h-screen">
      <Navbar userEmail={userEmail} onLogout={() => setUserEmail(null)} />
      <main className="invoice-page-main mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="no-print">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-800">
            Billing workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Create an invoice
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Add the billing details and services below. Your totals and tax are calculated as you work.
          </p>
        </div>
        {invoicesLoaded ? (
          <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] print:block">
            <div className="no-print">
              <InvoiceForm
                nextNumber={nextNumber}
                onCreateInvoice={handleCreateInvoice}
                onDraftChange={setDraftInvoice}
              />
            </div>
            <aside className="invoice-preview-aside xl:sticky xl:top-24">
              <div className="no-print mb-3">
                <h2 className="font-semibold text-slate-900">Live preview</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Updates as you enter invoice details.
                </p>
              </div>
              <div className="invoice-preview-viewport max-h-[calc(100vh-10rem)] overflow-auto border border-slate-300 bg-slate-200 p-2 shadow-inner">
                {draftInvoice ? (
                  <InvoiceTemplate invoice={draftInvoice} />
                ) : (
                  <div className="bg-white p-8 text-sm text-slate-500">
                    Preparing preview...
                  </div>
                )}
              </div>
            </aside>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading your invoices...
          </div>
        )}
      </main>
    </div>
  );
}
