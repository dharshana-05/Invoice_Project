"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, LogOut } from "lucide-react";
import { setAuthUser } from "@/lib/storage";

interface NavbarProps {
  userEmail: string | null;
  onLogout?: () => void;
}

export function Navbar({ userEmail, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  const handleLogout = () => {
    setAuthUser(null);
    onLogout?.();
    router.push("/login");
  };

  return (
    <header className="no-print sticky top-0 z-20 border-b border-slate-100/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white">
            <FileText className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[17px]">InvoiceMate</span>
        </Link>

        {isHome && !isAuthPage && (
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-500 md:flex">
            <Link href="#how-it-works" className="transition hover:text-slate-950">
              How it works
            </Link>
            <Link href="/dashboard" className="transition hover:text-slate-950">
              Dashboard
            </Link>
          </nav>
        )}

        <nav className="flex items-center gap-2.5 text-sm font-semibold">
          {!isHome && !isAuthPage && (
            <>
              <Link
                href="/dashboard"
                className={`hidden rounded-lg px-3 py-2 transition sm:inline-flex ${
                  pathname === "/dashboard"
                    ? "text-emerald-800"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/invoices/new"
                className="rounded-lg bg-emerald-800 px-3.5 py-2.5 text-xs text-white transition hover:bg-emerald-900 sm:px-4 sm:text-sm"
              >
                New invoice
              </Link>
            </>
          )}
          {userEmail ? (
            <>
              <span className="hidden max-w-36 truncate text-xs font-medium text-slate-500 lg:inline">
                {userEmail}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-slate-500 transition hover:bg-red-50 hover:text-red-700 sm:px-3"
                title={`Sign out ${userEmail}`}
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2.5 text-slate-600 transition hover:text-slate-950 sm:px-4"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-emerald-800 px-3.5 py-2.5 text-xs text-white transition hover:bg-emerald-900 sm:px-4 sm:text-sm"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
