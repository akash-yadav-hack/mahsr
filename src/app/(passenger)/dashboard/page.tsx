"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import {
  Accessibility,
  ArrowRight,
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
  stats: { total: number; confirmed: number; completed: number; cancelled: number };
  notifications: Array<{ id: number; title: string; message: string; type: string; createdAt: string }>;
}

const quickActions = [
  { href: "/book", label: "Book Ticket", icon: Ticket, color: "text-blue-600 bg-blue-50" },
  { href: "/pass", label: "QR Pass", icon: QrCode, color: "text-indigo-600 bg-indigo-50" },
  { href: "/tracking", label: "Track Train", icon: Map, color: "text-emerald-600 bg-emerald-50" },
  { href: "/navigate", label: "Station Map", icon: Compass, color: "text-sky-600 bg-sky-50" },
  { href: "/food", label: "Order Food", icon: Utensils, color: "text-amber-600 bg-amber-50" },
  { href: "/assistance", label: "Assistance", icon: Accessibility, color: "text-rose-600 bg-rose-50" },
  { href: "/copilot", label: "Ask Copilot", icon: Bot, color: "text-slate-700 bg-slate-100" },
];

const journeyStops = ["Mumbai BKC", "Thane", "Surat", "Vadodara", "Ahmedabad"];

function CountUp({ value }: { value: number }) {
  // simple render (keeps SSR/CSR stable) with tabular-nums
  return <span className="tabular-nums">{value}</span>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const reduce = useReducedMotion();
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardResponse>("/dashboard"),
  });

  const upcoming = data?.upcomingBooking;
  const stats = data?.stats;
  const pnr = upcoming?.pnr ?? "AERO-WX5K2U";
  const progress = 62; // demo progress for visual

  const greetingName = useMemo(() => (user?.name?.split(" ")[0] || "Akash"), [user?.name]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#2563EB]">Passenger dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Good to see you, {greetingName}</h1>
          <p className="mt-1 text-sm text-slate-600">Your trips, passes, and live rail services in one place.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
          Services operational
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
        {quickActions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.href}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              whileHover={reduce ? undefined : { y: -3 }}
            >
              <Link href={action.href} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">{action.label}</p>
                <p className="mt-1 text-[11px] text-slate-500">Open</p>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Upcoming journey</p>
              <p className="mt-1 text-sm text-slate-500">Live status and quick access to your digital pass.</p>
            </div>
            <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB] tabular-nums">PNR: {pnr}</span>
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-sm ring-1 ring-slate-200">
                  <TrainFront className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-900">Mumbai BKC <span className="mx-1 text-slate-400">?</span> Ahmedabad</p>
                  <p className="text-sm text-slate-500">
                    {upcoming ? new Date(upcoming.journeyDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "12 Dec 2026"} • {upcoming?.passengerName ?? user?.name ?? "Akash"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-emerald-700">En Route</p>
                <p className="text-xs text-slate-500 tabular-nums">320 km/h • Next: Vadodara (22 min)</p>
              </div>
            </div>

            <div className="mt-6">
              <div className="relative">
                <div className="h-2 w-full rounded-full bg-slate-200">
                  <motion.div
                    className="h-2 rounded-full bg-[#2563EB]"
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2"
                  initial={reduce ? false : { left: "0%" }}
                  animate={{ left: `calc(${progress}% - 14px)` }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#2563EB] text-white shadow-md">
                    <TrainFront className="h-3.5 w-3.5" />
                  </div>
                </motion.div>
              </div>
              <div className="mt-3 flex justify-between gap-2 text-[11px] text-slate-500">
                {journeyStops.map((stop, idx) => {
                  const active = idx <= 2;
                  return (
                    <div key={stop} className="flex flex-col items-center gap-1">
                      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[#2563EB]" : "bg-slate-300"}`} />
                      <span className={active ? "font-medium text-slate-700" : ""}>{stop}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href="/pass" className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]">
                Open Journey Twin QR Pass <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/tracking" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                View live tracking
              </Link>
            </div>
          </div>
        </motion.section>

        <div className="space-y-6">
          <motion.section initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.45 }} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Booking overview</p>
            <p className="mt-1 text-sm text-slate-500">Your activity at a glance.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="text-2xl font-bold tracking-tight text-slate-900"><CountUp value={stats?.total ?? 3} /></p>
                <p className="mt-1 text-xs text-slate-500">Total bookings</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="text-2xl font-bold tracking-tight text-[#2563EB]"><CountUp value={stats?.confirmed ?? 3} /></p>
                <p className="mt-1 text-xs text-slate-500">Upcoming</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-slate-600"><span>Completed</span><span className="font-medium tabular-nums text-slate-900">{stats?.completed ?? 0}</span></div>
              <div className="flex items-center justify-between text-slate-600"><span>Cancelled</span><span className="font-medium tabular-nums text-slate-900">{stats?.cancelled ?? 0}</span></div>
            </div>
          </motion.section>

          <motion.section initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.45 }} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Recent notifications</p>
                <p className="mt-1 text-sm text-slate-500">Alerts and journey updates.</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500 ring-1 ring-slate-200"><Bell className="h-4 w-4" /></div>
            </div>
            <div className="mt-4 space-y-3">
              {(data?.notifications?.length ? data.notifications.slice(0, 3) : [
                { id: 1, title: "Platform assigned", message: "MAHSR 101 departs from Platform 3 at Mumbai BKC.", createdAt: new Date().toISOString() },
              ]).map((n) => (
                <div key={n.id} className="flex gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{n.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}