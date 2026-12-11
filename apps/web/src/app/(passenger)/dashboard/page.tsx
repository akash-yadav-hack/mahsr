"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Accessibility,
  Bell,
  Bot,
  Compass,
  Map,
  QrCode,
  Ticket,
  TrainFront,
  Utensils,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";

interface DashboardResponse {
  upcomingBooking: {
    id: number;
    pnr: string;
    journeyDate: string;
    passengerName: string;
    farePaidInr: number;
    status: string;
  } | null;
  stats: {
    total: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  notifications: Array<{
    id: number;
    title: string;
    message: string;
    type: string;
    createdAt: string;
  }>;
}

const quickActions = [
  { href: "/book", label: "Book Ticket", icon: Ticket },
  { href: "/pass", label: "QR Pass", icon: QrCode },
  { href: "/tracking", label: "Track Train", icon: Map },
  { href: "/navigate", label: "Station Map", icon: Compass },
  { href: "/food", label: "Order Food", icon: Utensils },
  { href: "/assistance", label: "Assistance", icon: Accessibility },
  { href: "/copilot", label: "Ask Copilot", icon: Bot },
];

export default function PassengerDashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardResponse>("/dashboard"),
    enabled: !!user && !authLoading,
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Passenger Dashboard</h1>
        <p className="text-sm text-slate-600">
          Overview of your upcoming journey, bookings, and live alerts.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center text-xs font-medium text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600"
          >
            <action.icon className="h-5 w-5 text-blue-600" />
            <span>{action.label}</span>
          </Link>
        ))}
      </div>

      {(authLoading || isLoading) && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading your dashboard...
        </div>
      )}

      {!authLoading && !user && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Please{" "}
          <Link href="/login" className="font-semibold underline">
            sign in
          </Link>{" "}
          to view your live bookings and notifications.
        </div>
      )}

      {user && error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error instanceof Error && /failed to fetch|network|fetch/i.test(error.message)
            ? "Cannot connect to the API server. Make sure the backend is running on http://localhost:4000 (pnpm dev)."
            : "Could not load your dashboard right now. Please try again."}
        </div>
      )}

      {data && (
        <>
          {/* Upcoming Journey & Train Status */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Journey</h2>
                <TrainFront className="h-5 w-5 text-blue-600" />
              </div>
              {data.upcomingBooking ? (
                <div className="mt-4 space-y-2 text-sm">
                  <p className="font-semibold text-slate-900">
                    PNR: {data.upcomingBooking.pnr}
                  </p>
                  <p className="text-slate-600">Date: {data.upcomingBooking.journeyDate}</p>
                  <p className="text-slate-600">
                    Passenger: {data.upcomingBooking.passengerName}
                  </p>
                  <Link
                    href="/pass"
                    className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
                  >
                    Open Journey Twin QR Pass &rarr;
                  </Link>
                </div>
              ) : (
                <div className="mt-4 text-sm text-slate-600">
                  <p>No upcoming journeys booked yet.</p>
                  <Link
                    href="/book"
                    className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Plan a Journey
                  </Link>
                </div>
              )}
            </div>

            {/* Booking Overview */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Booking Overview</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-900">{data.stats.total}</p>
                  <p className="text-xs text-slate-500">Total Bookings</p>
                </div>
                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="text-2xl font-bold text-blue-700">{data.stats.confirmed}</p>
                  <p className="text-xs text-blue-600">Upcoming</p>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">Recent Notifications</h2>
            </div>
            {data.notifications.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No new notifications.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {data.notifications.map((n) => (
                  <li key={n.id} className="py-3 text-sm">
                    <p className="font-medium text-slate-900">{n.title}</p>
                    <p className="text-slate-600">{n.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}