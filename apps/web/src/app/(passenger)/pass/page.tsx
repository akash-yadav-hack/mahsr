"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { CheckCircle2, Download, QrCode, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getOfflinePasses, savePassOffline, type OfflinePass } from "@/lib/offline-pass";

interface BookingItem {
  id: number;
  pnr: string;
  journeyDate: string;
  passengerName: string;
  status: string;
  qrPayload: string;
}

export default function JourneyTwinPassPage() {
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [offlinePasses, setOfflinePasses] = useState<OfflinePass[]>([]);
  const [savedPnr, setSavedPnr] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => apiFetch<{ bookings: BookingItem[] }>("/bookings"),
  });

  const confirmedBookings = data?.bookings.filter((b) => b.status === "confirmed") ?? [];

  useEffect(() => {
    getOfflinePasses()
      .then(setOfflinePasses)
      .catch(() => {});
  }, []);

  useEffect(() => {
    confirmedBookings.forEach(async (b) => {
      if (!qrMap[b.pnr]) {
        const url = await QRCode.toDataURL(b.qrPayload, { width: 220, margin: 2 });
        setQrMap((prev) => ({ ...prev, [b.pnr]: url }));
      }
    });
  }, [confirmedBookings, qrMap]);

  const handleSaveOffline = async (b: BookingItem) => {
    const qrDataUrl = qrMap[b.pnr] ?? (await QRCode.toDataURL(b.qrPayload, { width: 220 }));
    const pass: OfflinePass = {
      pnr: b.pnr,
      passengerName: b.passengerName,
      journeyDate: b.journeyDate,
      qrPayload: b.qrPayload,
      qrDataUrl,
      savedAt: new Date().toISOString(),
    };
    await savePassOffline(pass);
    setSavedPnr(b.pnr);
    setOfflinePasses(await getOfflinePasses());
  };

  const handleVerify = async (pnr: string) => {
    const res = await apiFetch<{ valid: boolean; status?: string }>("/bookings/verify-qr", {
      method: "POST",
      body: JSON.stringify({ pnr }),
    });
    setVerifyResult(
      res.valid ? `Pass ${pnr} is VALID and confirmed.` : `Pass ${pnr} is invalid (${res.status}).`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Journey Twin – Digital Pass</h1>
        <p className="text-sm text-slate-600">
          Your QR-based demo journey passes with offline IndexedDB access and verification.
        </p>
      </div>

      {savedPnr && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4" />
          Pass {savedPnr} saved for offline access.
        </div>
      )}

      {verifyResult && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          <ShieldCheck className="h-4 w-4" />
          {verifyResult}
        </div>
      )}

      {confirmedBookings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          No confirmed bookings found. Book a ticket first to generate your Journey Twin QR pass.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {confirmedBookings.map((b) => (
            <div
              key={b.pnr}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
            >
              <div className="flex items-center gap-2 text-blue-600">
                <QrCode className="h-5 w-5" />
                <span className="text-sm font-semibold">PNR: {b.pnr}</span>
              </div>
              {qrMap[b.pnr] && (
                <img
                  src={qrMap[b.pnr]}
                  alt={`QR Pass for ${b.pnr}`}
                  className="mt-4 h-48 w-48 rounded-lg border border-slate-100"
                />
              )}
              <p className="mt-4 font-semibold text-slate-900">{b.passengerName}</p>
              <p className="text-xs text-slate-500">Journey Date: {b.journeyDate}</p>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveOffline(b)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save Offline
                </button>
                <button
                  type="button"
                  onClick={() => handleVerify(b.pnr)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verify Pass
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {offlinePasses.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Saved Offline Passes ({offlinePasses.length})
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {offlinePasses.map((p) => (
              <div key={p.pnr} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                <img src={p.qrDataUrl} alt={p.pnr} className="h-14 w-14 rounded" />
                <div className="text-xs">
                  <p className="font-semibold text-slate-900">{p.pnr}</p>
                  <p className="text-slate-600">{p.passengerName}</p>
                  <p className="text-slate-500">{p.journeyDate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
