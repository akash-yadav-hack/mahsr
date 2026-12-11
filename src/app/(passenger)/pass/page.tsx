"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Bell, Download, ShieldCheck, TrainFront, WifiOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getOfflinePasses, savePassOffline, type OfflinePass } from "@/lib/offline-pass";
import { useAuth } from "@/components/auth-provider";

interface BookingItem {
  id: number;
  pnr: string;
  journeyDate: string;
  passengerName: string;
  status: string;
  qrPayload: string;
}

export default function JourneyTwinPassPage() {
  const { user } = useAuth();
  const reduce = useReducedMotion();
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [offlinePasses, setOfflinePasses] = useState<OfflinePass[]>([]);
  const [savedPnr, setSavedPnr] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => apiFetch<{ bookings: BookingItem[] }>("/bookings"),
  });

  const confirmedBookings = data?.bookings.filter((b) => b.status === "confirmed") ?? [];
  const primary = confirmedBookings[0];

  useEffect(() => { getOfflinePasses().then(setOfflinePasses).catch(() => {}); }, []);

  useEffect(() => {
    confirmedBookings.forEach(async (b) => {
      if (!qrMap[b.pnr]) {
        const url = await QRCode.toDataURL(b.qrPayload, { width: 260, margin: 1, color: { dark: "#0F172A", light: "#FFFFFF" } });
        setQrMap((prev) => ({ ...prev, [b.pnr]: url }));
      }
    });
  }, [confirmedBookings, qrMap]);

  const handleSaveOffline = async (b: BookingItem) => {
    const qrDataUrl = qrMap[b.pnr] ?? (await QRCode.toDataURL(b.qrPayload, { width: 260, margin: 1 }));
    const pass: OfflinePass = { pnr: b.pnr, passengerName: b.passengerName, journeyDate: b.journeyDate, qrPayload: b.qrPayload, qrDataUrl, savedAt: new Date().toISOString() };
    await savePassOffline(pass);
    setSavedPnr(b.pnr);
    setOfflinePasses(await getOfflinePasses());
  };

  const handleVerify = async (pnr: string) => {
    const res = await apiFetch<{ valid: boolean; status?: string }>("/bookings/verify-qr", { method: "POST", body: JSON.stringify({ pnr }) });
    setVerifyResult(res.valid ? `Pass ${pnr} is verified and valid for boarding.` : `Pass ${pnr} is invalid (${res.status ?? "unknown"}).`);
  };

  const displayName = primary?.passengerName ?? user?.name ?? "Akash";
  const displayPnr = primary?.pnr ?? "AERO-WX5K2U";
  const displayDate = primary ? new Date(primary.journeyDate).toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "12-11-2026 08:30 AM";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#2563EB]">Digital ticket</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Journey Twin QR Pass</h1>
        <p className="text-sm text-slate-600">Your offline-ready boarding pass for fast station entry and verification.</p>
      </div>

      {verifyResult && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <BadgeCheck className="h-4 w-4" /> {verifyResult}
        </div>
      )}
      {savedPnr && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-[#EFF6FF] px-4 py-3 text-sm text-blue-800">
          <WifiOff className="h-4 w-4" /> Pass {savedPnr} saved for offline access.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="mx-auto w-full max-w-[420px]">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white"><TrainFront className="h-4 w-4" /></span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">AeroTrack Digital Pass</p>
                  <p className="text-[11px] text-slate-500">Mumbai–Ahmedabad HSR</p>
                </div>
              </div>
              <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-500 ring-1 ring-slate-200"><Bell className="h-4 w-4" /></button>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Passenger</p>
                  <p className="mt-1 text-base font-semibold text-slate-900">{displayName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">PNR</p>
                  <p className="mt-1 font-semibold tabular-nums text-slate-900">{displayPnr}</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div>
                  <p className="text-2xl font-bold tracking-tight text-slate-900">BKC</p>
                  <p className="mt-1 text-xs text-slate-500">Mumbai BKC</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="h-px w-8 bg-slate-200" />
                    <TrainFront className="h-4 w-4 text-[#2563EB]" />
                    <span className="h-px w-8 bg-slate-200" />
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">Confirmed</span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold tracking-tight text-slate-900">ADI</p>
                  <p className="mt-1 text-xs text-slate-500">Ahmedabad Sabarmati</p>
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <div className="relative rounded-2xl border border-slate-200 bg-white p-4">
                  {qrMap[displayPnr] ? (
                    <img src={qrMap[displayPnr]} alt={`QR pass ${displayPnr}`} className="h-52 w-52 rounded-lg" />
                  ) : (
                    <div className="flex h-52 w-52 items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-400">Generating QR...</div>
                  )}
                  <div className="pointer-events-none absolute inset-x-4 top-4 h-10 overflow-hidden rounded">
                    <div className="scanline h-8 w-full bg-gradient-to-b from-transparent via-blue-500/10 to-transparent" />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                Verified Offline Digital Pass
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-dashed border-slate-200 pt-5 text-sm">
                <div><p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Coach</p><p className="mt-1 font-semibold text-slate-900 tabular-nums">C3</p></div>
                <div><p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Seat</p><p className="mt-1 font-semibold text-slate-900 tabular-nums">42</p></div>
                <div><p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Departure</p><p className="mt-1 font-semibold text-slate-900 tabular-nums">{displayDate}</p></div>
                <div><p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Platform</p><p className="mt-1 font-semibold text-slate-900 tabular-nums">3</p></div>
              </div>
            </div>

            <div className="flex gap-3 border-t border-slate-100 bg-[#F8FAFC] px-6 py-4">
              <button type="button" onClick={() => primary && handleSaveOffline(primary)} disabled={!primary} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                <Download className="h-4 w-4" /> Save offline
              </button>
              <button type="button" onClick={() => primary && handleVerify(primary.pnr)} disabled={!primary} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50">
                <ShieldCheck className="h-4 w-4" /> Verify pass
              </button>
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Your confirmed passes</h2>
            <p className="mt-1 text-sm text-slate-500">Select/verify any confirmed booking pass.</p>
            <div className="mt-4 space-y-3">
              {confirmedBookings.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-slate-600">
                  No confirmed bookings yet. A demo pass preview is shown. <span className="text-slate-500">Book a ticket to generate a real QR pass.</span>
                </div>
              ) : confirmedBookings.map((b) => (
                <div key={b.pnr} className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#2563EB] ring-1 ring-slate-200"><TrainFront className="h-4 w-4" /></div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 tabular-nums">{b.pnr}</p>
                      <p className="text-xs text-slate-500">{b.passengerName} • {b.journeyDate}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleSaveOffline(b)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">Save</button>
                    <button onClick={() => handleVerify(b.pnr)} className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8]">Verify</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {offlinePasses.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Saved offline ({offlinePasses.length})</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {offlinePasses.map((p) => (
                  <div key={p.pnr} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                    <img src={p.qrDataUrl} alt={p.pnr} className="h-14 w-14 rounded-md border border-slate-100 bg-white" />
                    <div className="min-w-0 text-xs">
                      <p className="font-semibold text-slate-900 tabular-nums">{p.pnr}</p>
                      <p className="truncate text-slate-600">{p.passengerName}</p>
                      <p className="text-slate-500">{p.journeyDate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}