"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Accessibility,
  Bot,
  Compass,
  LayoutDashboard,
  LogOut,
  Map,
  QrCode,
  Ticket,
  TrainFront,
  User,
  Utensils,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/shared";

const passengerNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/book", label: "Book Ticket", icon: Ticket },
  { href: "/pass", label: "Journey Twin QR", icon: QrCode },
  { href: "/tracking", label: "Live Tracking", icon: Map },
  { href: "/navigate", label: "Coach Compass", icon: Compass },
  { href: "/food", label: "Food Ordering", icon: Utensils },
  { href: "/assistance", label: "Assistance", icon: Accessibility },
  { href: "/copilot", label: "Copilot", icon: Bot },
  { href: "/journeys", label: "My Journeys", icon: User },
];

export function PassengerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();
  const reduce = useReducedMotion();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-[#2563EB]" />
          Loading your workspace...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sign in required</h1>
        <p className="mt-2 text-sm text-slate-600">Please sign in to access passenger features like booking, QR pass, and tracking.</p>
        <Link href="/login" className="mt-5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] gap-0 px-4 py-6 sm:px-6 lg:px-8">
      <aside className="sticky top-24 hidden h-[calc(100vh-7rem)] w-64 shrink-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm lg:flex">
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-2 text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white"><TrainFront className="h-4 w-4" /></span>
            <span className="font-semibold tracking-tight">{APP_NAME}</span>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#F8FAFC] px-3 py-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF6FF] text-sm font-semibold text-[#2563EB]">
              {(user.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">Passenger</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {passengerNav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "text-[#2563EB]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-pill"
                    className="absolute inset-0 rounded-xl bg-[#EFF6FF] ring-1 ring-blue-100"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
                  />
                )}
                <Icon className={cn("relative z-10 h-4 w-4", active ? "text-[#2563EB]" : "text-slate-400")} />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:pl-6">
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {passengerNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={cn("whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium", active ? "border-blue-200 bg-[#EFF6FF] text-[#2563EB]" : "border-slate-200 bg-white text-slate-600")}>
                {item.label}
              </Link>
            );
          })}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}