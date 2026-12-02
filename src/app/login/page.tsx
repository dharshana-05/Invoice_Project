"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { setAuthUser } from "@/lib/storage";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setAuthUser(email.trim());
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={null} />
      <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2">
        <div className="hidden max-w-lg lg:block">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <FileText className="h-4 w-4" /> Your business, beautifully organized
          </div>
          <h1 className="mt-7 text-5xl font-semibold leading-tight tracking-tight text-slate-950">
            Welcome back to a clearer way to bill.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-500">
            Pick up where you left off. Your invoices and billing overview are
            ready when you are.
          </p>
        </div>

        <section className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_24px_70px_-45px_rgba(15,23,42,0.28)] sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Welcome back
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Sign in to InvoiceMate
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Access your invoices and keep your business moving.
          </p>

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Email address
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="form-input"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-100"
            >
              Sign in <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to InvoiceMate?{" "}
            <Link href="/signup" className="font-semibold text-emerald-800 hover:text-emerald-950">
              Create an account
            </Link>
          </p>
          <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] leading-5 text-slate-400">
            Demo access only. Sign-in is stored in this browser and does not
            verify credentials with a server.
          </p>
        </section>
      </main>
    </div>
  );
}
