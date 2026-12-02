"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Invoice } from "@/types/invoice";
import { getAuthUser, loadInvoices, saveInvoices } from "@/lib/storage";
import { calculateInvoiceTotals, formatCurrency } from "@/lib/calculations";
import { exportInvoiceToPdf } from "@/lib/pdfExport";

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");

  useEffect(() => {
    setInvoices(loadInvoices());
    setUserEmail(getAuthUser());
  }, []);

  const handleDelete = (id: string) => {
    const updated = invoices.filter((inv) => inv.id !== id);
    setInvoices(updated);
    saveInvoices(updated);
  };

  const filteredInvoices =
    filter === "All" ? invoices : invoices.filter((inv) => inv.status === filter);

  const totalBilled = invoices.reduce(
    (acc, inv) =>
      acc +
      calculateInvoiceTotals(inv.items, inv.taxRate, inv.discountAmount).grandTotal,
    0
  );

  return (
    <div className="min-h-screen">
      <Navbar userEmail={userEmail} onLogout={() => setUserEmail(null)} />
      <main className="mx-auto max-w-6xl space-y-7 px-5 py-9 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Your workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Invoices
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              A clear view of your billing, all in one place.
            </p>
          </div>
          <Link
            href="/invoices/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            + Create invoice
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Total billed", formatCurrency(totalBilled), "Across all invoices"],
            ["Invoices", String(invoices.length), "Created in your workspace"],
            [
              "Awaiting payment",
              String(invoices.filter((invoice) => invoice.status === "Pending").length),
              "Pending invoices",
            ],
          ].map(([label, value, note]) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{note}</p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Recent invoices</h2>
              <p className="mt-1 text-xs text-slate-500">
                Track status and quickly access invoice actions.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["All", "Paid", "Pending", "Draft"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    filter === tab
                      ? "bg-emerald-800 text-white"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Invoice</th>
                  <th className="px-5 py-3.5 font-semibold">Client</th>
                  <th className="px-5 py-3.5 font-semibold">Issue date</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Total</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => {
                  const totals = calculateInvoiceTotals(
                    inv.items,
                    inv.taxRate,
                    inv.discountAmount
                  );
                  return (
                    <tr key={inv.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">{inv.clientName}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{inv.clientEmail}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{inv.issueDate}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            inv.status === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : inv.status === "Pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        {formatCurrency(totals.grandTotal)}
                      </td>
                      <td className="space-x-1 px-5 py-4 text-right">
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-emerald-800"
                          title="View invoice"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => exportInvoiceToPdf(inv)}
                          className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-emerald-800"
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(inv.id)}
                          className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Delete invoice"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <p className="font-medium text-slate-700">No invoices here yet</p>
                      <p className="mt-1 text-sm text-slate-400">
                        Create an invoice to see it in your workspace.
                      </p>
                      <Link
                        href="/invoices/new"
                        className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        Create an invoice <span aria-hidden="true">&nbsp;→</span>
                      </Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
