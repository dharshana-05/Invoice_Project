"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Invoice } from "@/types/invoice";
import { getAuthUser, loadInvoices } from "@/lib/storage";
import { exportInvoiceToPdf } from "@/lib/pdfExport";
import { InvoiceTemplate } from "@/components/InvoiceTemplate";

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    setUserEmail(getAuthUser());
    const all = loadInvoices();
    const found = all.find((item) => item.id === params.id) ?? null;
    setInvoice(found);
  }, [params.id]);

  if (!invoice) {
    return (
      <div className="min-h-screen">
        <Navbar userEmail={userEmail} onLogout={() => setUserEmail(null)} />
        <main className="mx-auto max-w-4xl px-5 py-16 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
            <p className="font-medium text-slate-700">Invoice not found.</p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex font-semibold text-emerald-800 hover:underline"
            >
              Back to Invoices
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={userEmail} onLogout={() => setUserEmail(null)} />
      <main className="invoice-page-main mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" /> Back to invoices
          </Link>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" /> Print
            </button>
            <button
              onClick={() => exportInvoiceToPdf(invoice)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0b3f7d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#08234f]"
            >
              <Download className="h-4 w-4" /> Download PDF
            </button>
          </div>
        </div>
        <InvoiceTemplate invoice={invoice} />
      </main>
    </div>
  );
}
