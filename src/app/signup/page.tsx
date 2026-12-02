"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { setAuthUser } from "@/lib/storage";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }

    setAuthUser(email.trim());
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={null} />
      <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2">
        <div className="hidden max-w-lg lg:block">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <FileText className="h-4 w-4" /> Simple tools. More time for you.
          </div>
          <h1 className="mt-7 text-5xl font-semibold leading-tight tracking-tight text-slate-950">
            Start with a better way to invoice.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-500">
            Set up your workspace and turn the work you do into invoices your
            clients can understand at a glance.
          </p>
          <ul className="mt-8 space-y-4 text-sm font-medium text-slate-600">
            {[
              "Build professional invoices in minutes",
              "See GST and totals update as you work",
              "Download a ready-to-share PDF",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="rounded-full bg-emerald-100 p-1 text-emerald-800">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <section className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_24px_70px_-45px_rgba(15,23,42,0.28)] sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Get started
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Create your workspace
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Get your first invoice ready in just a few steps.
          </p>

          <form onSubmit={handleSignup} className="mt-7 space-y-5">
            {error && (
              <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
                Your name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Morgan"
                required
                className="form-input"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="form-input"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength={8}
                required
                className="form-input"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-100"
            >
              Create account <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-emerald-800 hover:text-emerald-950">
              Sign in
            </Link>
          </p>
          <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] leading-5 text-slate-400">
            Demo access only. This prototype stores a signed-in email in this
            browser; it does not create a secure account or store your password.
          </p>
        </section>
      </main>
    </div>
  );
}
