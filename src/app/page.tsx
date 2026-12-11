"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowRightLeft,
  Calendar,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  QrCode,
  ShieldCheck,
  TrainFront,
  Utensils,
} from "lucide-react";

const highlights = [
  { label: "Corridor Length", value: "508 km", icon: MapPin },
  { label: "Top Speed", value: "320 km/h", icon: GaugeIcon },
  { label: "Travel Time", value: "~2h 07m", icon: Clock },
  { label: "Smart Stations", value: "12 Hubs", icon: ShieldCheck },
];

function GaugeIcon(props: React.ComponentProps<typeof TrainFront>) {
  return <TrainFront {...props} />;
}

const quickFeatures = [
  { title: "Journey Twin — Digital Pass", description: "Generate QR-based tickets with offline access and instant platform details.", icon: QrCode },
  { title: "Coach Compass", description: "Indoor station navigation to your platform, coach, lifts, and accessible routes.", icon: Compass },
  { title: "Onboard Food & Assistance", description: "Order meals directly to your seat or request wheelchair and staff support.", icon: Utensils },
];

const stations = [
  { name: "Mumbai BKC", x: 70, y: 250 },
  { name: "Thane", x: 170, y: 210 },
  { name: "Virar", x: 270, y: 170 },
  { name: "Vapi", x: 390, y: 145 },
  { name: "Surat", x: 510, y: 120 },
  { name: "Vadodara", x: 640, y: 90 },
  { name: "Ahmedabad", x: 760, y: 60 },
];

export default function HomePage() {
  const reduce = useReducedMotion();
  const [from, setFrom] = useState("Mumbai BKC");
  const [to, setTo] = useState("Ahmedabad");
  const [swapped, setSwapped] = useState(false);
  const [searching, setSearching] = useState(false);

  const swap = () => {
    setSwapped((s) => !s);
    setFrom(to);
    setTo(from);
  };

  const onSearch = () => {
    setSearching(true);
    setTimeout(() => setSearching(false), 900);
  };

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <main className="overflow-x-hidden bg-[#F8FAFC]">
      <section className="relative border-b border-slate-200/70 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,#EFF6FF_0%,#F8FAFC_60%)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
          <div>
            <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#2563EB]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                MUMBAI – AHMEDABAD HIGH-SPEED RAIL • 320 KM/H
              </span>
            </motion.div>
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease }}
              className="mt-6 max-w-xl text-4xl font-extrabold tracking-[-0.03em] text-slate-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]"
            >
              Your Complete High-Speed Rail Journey,{" "}
              <span className="text-[#2563EB]">Connected.</span>
            </motion.h1>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease }}
              className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Search trains, book seats, carry an offline QR digital pass, navigate stations with Coach Compass, and track your bullet train live.
            </motion.p>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <motion.div whileHover={reduce ? undefined : { scale: 1.02 }} whileTap={reduce ? undefined : { scale: 0.98 }}>
                <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-[#1D4ED8]">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <Link href="/features" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                Explore Features
              </Link>
            </motion.div>

            <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-10 flex items-center gap-6 text-sm text-slate-500">
              <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#10B981]" /> Live tracking</div>
              <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#2563EB]" /> Offline QR pass</div>
            </motion.div>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease }}
            className="relative"
          >
            <div className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Corridor map</p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" /> Live
                </span>
              </div>
              <svg viewBox="0 0 820 300" className="w-full">
                <defs>
                  <linearGradient id="trackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#93C5FD" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>
                <path d="M40 280 C 180 270, 250 260, 350 210 S 560 130, 780 70" fill="none" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
                <path d="M40 276 C 180 266, 250 256, 350 206 S 560 126, 780 66" fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="6 6" />
                <motion.path
                  d="M70 252 C 170 230, 250 200, 350 170 S 560 120, 760 62"
                  fill="none"
                  stroke="url(#trackGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={reduce ? undefined : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.6, ease: "easeInOut", delay: 0.3 }}
                />
                {stations.map((s, i) => (
                  <g key={s.name}>
                    <motion.circle
                      cx={s.x} cy={s.y} r="6" fill="white" stroke="#2563EB" strokeWidth="2.5"
                      initial={reduce ? undefined : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.4 + i * 0.08, type: "spring", stiffness: 260, damping: 20 }}
                    />
                    {i === 4 && (
                      <motion.circle cx={s.x} cy={s.y} r="10" fill="none" stroke="#2563EB" strokeWidth="1.5"
                        animate={reduce ? undefined : { r: [10, 18, 10], opacity: [0.7, 0, 0.7] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <text x={s.x} y={s.y + 20} textAnchor="middle" fontSize="10" fill="#475569" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="500">
                      {s.name}
                    </text>
                  </g>
                ))}
                <motion.g initial={reduce ? undefined : { x: -120, y: 40, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ delay: 1.1, duration: 0.9, ease }}>
                  <g transform="translate(430,112) rotate(-12)">
                    <rect x="0" y="0" width="86" height="28" rx="10" fill="#2563EB" />
                    <rect x="68" y="2" width="22" height="24" rx="8" fill="#1D4ED8" />
                    <rect x="8" y="7" width="10" height="8" rx="2" fill="#BFDBFE" />
                    <rect x="22" y="7" width="10" height="8" rx="2" fill="#BFDBFE" />
                    <rect x="36" y="7" width="10" height="8" rx="2" fill="#BFDBFE" />
                    <rect x="50" y="7" width="10" height="8" rx="2" fill="#BFDBFE" />
                    <rect x="2" y="24" width="82" height="4" rx="2" fill="#0F172A" opacity="0.15" />
                  </g>
                </motion.g>
                <text x="620" y="280" fontSize="10" fill="#94A3B8" fontFamily="Plus Jakarta Sans, sans-serif">Mumbai ? Ahmedabad • 508 km</text>
              </svg>
            </div>
          </motion.div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.6, ease }}
            className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
          >
            <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_1fr_1fr_auto] lg:items-end">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">From</span>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-500/10">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <input value={from} onChange={(e) => setFrom(e.target.value)} className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" placeholder="Origin station" />
                </div>
              </label>
              <div className="flex items-end justify-center pb-0.5">
                <motion.button
                  type="button"
                  onClick={swap}
                  animate={{ rotate: swapped ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#2563EB]"
                  aria-label="Swap stations"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                </motion.button>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">To</span>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-500/10">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <input value={to} onChange={(e) => setTo(e.target.value)} className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" placeholder="Destination station" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">Date</span>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-500/10">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <input type="date" defaultValue="2026-12-11" className="w-full bg-transparent text-sm text-slate-900 outline-none" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">Class</span>
                <select className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10">
                  <option>Standard</option>
                  <option>Business</option>
                  <option>First Class</option>
                </select>
              </label>
              <motion.button
                type="button"
                onClick={onSearch}
                whileHover={reduce ? undefined : { scale: 1.01 }}
                whileTap={reduce ? undefined : { scale: 0.99 }}
                className="inline-flex min-w-[150px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#1D4ED8]"
              >
                {searching ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <>Search Trains <ChevronRight className="h-4 w-4" /></>}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {highlights.map((item, i) => (
            <motion.div
              key={item.label}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.05, duration: 0.45, ease }}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <item.icon className="h-5 w-5" />
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight text-slate-900">{item.value}</p>
              <p className="text-sm text-slate-600">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#2563EB]">Built for the full journey</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything you need, before and after boarding.</h2>
            <p className="mt-3 text-slate-600">From pre-trip planning to station arrival and onboard comfort — in one calm interface.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {quickFeatures.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.06, duration: 0.45, ease }}
                whileHover={reduce ? undefined : { y: -3 }}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <feat.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.description}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] opacity-0 transition-opacity group-hover:opacity-100">
                  Learn more <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}