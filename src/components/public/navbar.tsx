"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, TrainFront, X, LogOut } from "lucide-react";
import { APP_NAME } from "@/lib/shared";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth-provider";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/faqs", label: "Help & FAQs" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const reduce = useReducedMotion();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm shadow-blue-600/20">
            <TrainFront className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">{APP_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "text-[#2563EB]" : "text-slate-600 hover:text-slate-900"
                )}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="navbar-indicator"
                    className="absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-[#2563EB]"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <AnimatePresence mode="wait" initial={false}>
            {user ? (
              <motion.div
                key="authed"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1 pr-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
                    {(user.name || "U").slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[120px] truncate text-sm font-medium text-slate-700">{user.name}</span>
                </div>
                <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="guest"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">
                  Sign In
                </Link>
                <motion.div whileHover={reduce ? undefined : { scale: 1.02 }} whileTap={reduce ? undefined : { scale: 0.98 }}>
                  <Link href="/register" className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]">
                    Register
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200 bg-white md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium",
                    pathname === link.href ? "bg-[#EFF6FF] text-[#2563EB]" : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {user ? (
                  <>
                    <div className="px-3 py-1 text-sm text-slate-500">Signed in as <span className="font-medium text-slate-800">{user.name}</span></div>
                    <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700">Dashboard</Link>
                    <button type="button" onClick={() => { setMobileOpen(false); logout(); }} className="rounded-lg bg-[#2563EB] px-4 py-2 text-center text-sm font-medium text-white">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700">Sign In</Link>
                    <Link href="/register" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[#2563EB] px-4 py-2 text-center text-sm font-medium text-white">Register</Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}