"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCheck2,
  FileText,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getAuthUser } from "@/lib/storage";

const benefits = [
  {
    icon: Zap,
    title: "Less admin. More momentum.",
    description:
      "Create a polished invoice in minutes, not after hours of spreadsheet cleanup.",
  },
  {
    icon: ShieldCheck,
    title: "Every number, taken care of.",
    description:
      "Subtotals and GST update as you work, so your totals are always clear.",
  },
  {
    icon: FileCheck2,
    title: "Ready to send, right away.",
    description:
      "Keep your billing in one place and download a client-ready PDF whenever you need it.",
  },
];

export default function HomePage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    setUserEmail(getAuthUser());
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar userEmail={userEmail} onLogout={() => setUserEmail(null)} />
      <main>
        <section className="hero-grid overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1fr_0.92fr] lg:gap-16 lg:pb-28 lg:pt-24">
            <div className="relative z-10">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Invoicing that moves your business forward
              </div>
              <h1 className="max-w-2xl text-5xl font-semibold leading-[1.06] tracking-[-0.055em] text-slate-950 sm:text-6xl lg:text-[4.35rem]">
                Good work deserves{" "}
                <span className="text-emerald-700">to get paid.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Create clear, professional invoices and keep your billing
                moving. Less chasing paperwork, more time for the work you
                love.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={userEmail ? "/invoices/new" : "/signup"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-800"
                >
                  Create your first invoice <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white"
                >
                  See how it works <ArrowDown className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-700" /> Automatic
                  GST calculations
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-700" /> Downloadable
                  PDF invoices
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[500px]">
              <div className="absolute -inset-8 rounded-[2.5rem] bg-emerald-200/50 blur-3xl" />
              <div className="relative rounded-[1.75rem] border border-white bg-white p-3 shadow-[0_32px_100px_-40px_rgba(15,76,58,0.42)] sm:p-5">
                <div className="rounded-[1.3rem] bg-slate-50 p-5 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                        Your overview
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-slate-900">
                        A clearer view of business
                      </h2>
                    </div>
                    <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-800">
                      <FileText className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-6 rounded-2xl bg-slate-950 p-5 text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">
                        Invoice total
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-emerald-200">
                        LIVE TOTALS
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-semibold tracking-tight">
                      ₹48,970<span className="text-lg text-slate-400">.00</span>
                    </p>
                    <div className="mt-5 flex items-center gap-2 text-xs text-emerald-200">
                      <ArrowUpRight className="h-4 w-4" />
                      Tax and totals update as you edit
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3.5">
                      <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                        <FileCheck2 className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          Website redesign
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          INV-024 · Acme Studio
                        </p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                        Pending
                      </span>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3.5">
                      <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                        <FileCheck2 className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          Brand identity
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          INV-023 · Northstar Co.
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                        Paid
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 text-center text-[10px] text-slate-400">
                    A preview of your simple, focused workspace
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-100 bg-white">
          <div className="mx-auto grid max-w-6xl gap-5 px-5 py-7 sm:grid-cols-3 sm:px-8">
            {[
              ["Create", "Build an invoice around your work"],
              ["Calculate", "See tax and totals update instantly"],
              ["Share", "Download a PDF ready for your client"],
            ].map(([title, detail], index) => (
              <div className="flex items-center gap-4 sm:justify-center" key={title}>
                <span className="text-sm font-bold text-emerald-700">
                  0{index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Built for your day-to-day
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              A little less busywork changes everything.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              The essentials to get from completed work to a clear invoice,
              without the clutter.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-slate-900/5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-slate-300">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-emerald-800 px-7 py-9 text-white sm:flex-row sm:items-center sm:px-12 sm:py-12">
            <div>
              <p className="text-sm font-medium text-emerald-100">
                Your next invoice can be your easiest one.
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Make getting paid feel simple.
              </h2>
            </div>
            <Link
              href={userEmail ? "/invoices/new" : "/signup"}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
            >
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} InvoiceMate</span>
          <span>Thoughtful tools for better business.</span>
        </div>
      </footer>
    </div>
  );
}
