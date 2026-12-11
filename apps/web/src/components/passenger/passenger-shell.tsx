"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Accessibility,
  Bot,
  Compass,
  LayoutDashboard,
  LogOut,
  Map,
  QrCode,
  Ticket,
  User,
  Utensils,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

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
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/login");
  };

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Loading passenger workspace...
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 lg:w-60">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Passenger Portal
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-slate-900">
              {session?.user?.name ?? "Guest Passenger"}
            </p>
          </div>
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {passengerNav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-4 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
