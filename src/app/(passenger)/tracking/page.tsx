"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, Clock, Gauge, MapPin, Radio, TrainFront } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface TrackingResponse {
  trainNumber: string;
  status: string;
  speedKmh: number;
  delayMinutes: number;
  currentLocation: { lat: number; lng: number };
  nextStation: string;
  eta: string;
  alerts: Array<{ id: string; type: string; message: string }>;
  stations: Array<{ id: number; code: string; name: string; latitude: number; longitude: number }>;
}

const corridorStops = ["Mumbai BKC", "Thane", "Virar", "Vapi", "Surat", "Vadodara", "Ahmedabad"];

export default function LiveTrackingPage() {
  const [trainNumber, setTrainNumber] = useState("MAHSR-101");
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const reduce = useReducedMotion();

  const { data } = useQuery({
    queryKey: ["tracking", trainNumber],
    queryFn: () => apiFetch<TrackingResponse>(`/tracking/${trainNumber}`),
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
      center: [72.9, 21.5],
      zoom: 6,
    });
    map.addControl(new maplibregl.NavigationControl(), "top-right");
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !data) return;
    const lngLat: [number, number] = [data.currentLocation.lng, data.currentLocation.lat];
    if (!markerRef.current) {
      const el = document.createElement("div");
      el.style.width = "18px"; el.style.height = "18px"; el.style.borderRadius = "9999px";
      el.style.background = "#2563EB"; el.style.boxShadow = "0 0 0 6px rgba(37,99,235,0.18)";
      el.style.border = "2px solid white";
      markerRef.current = new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(mapRef.current);
    } else {
      markerRef.current.setLngLat(lngLat);
    }
  }, [data]);

  const progressIndex = Math.max(0, corridorStops.findIndex((s) => data?.nextStation?.includes(s.split(" ")[0] || "")));
  const progressPct = data ? Math.min(92, Math.max(12, ((progressIndex >= 0 ? progressIndex : 3) / (corridorStops.length - 1)) * 100)) : 55;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#2563EB]">Live operations</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Live Train Tracking</h1>
          <p className="text-sm text-slate-600">Track your bullet train position, speed, and ETA across the corridor.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
          Live telemetry • refreshes every 10s
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-700">Train</label>
        <select value={trainNumber} onChange={(e) => setTrainNumber(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10">
          <option value="MAHSR-101">MAHSR-101 (Morning Express)</option>
          <option value="MAHSR-102">MAHSR-102 (Evening Express)</option>
        </select>
        <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB] tabular-nums">PNR: AERO-WX5K2U</span>
      </div>

      <motion.section initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]"><TrainFront className="h-5 w-5" /></div>
              <div>
                <p className="font-semibold text-slate-900">{data?.trainNumber ?? trainNumber} <span className="text-slate-400">•</span> <span className="text-slate-600">Mumbai BKC ? Ahmedabad</span></p>
                <p className="text-xs text-slate-500">Passenger: Akash • Coach C3 • Seat 42</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${data?.status === "delayed" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${data?.status === "delayed" ? "bg-amber-500" : "bg-emerald-500"}`} />
                {data?.status === "delayed" ? `Delayed ${data.delayMinutes} min` : "En Route"}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="relative">
              <div className="h-2 rounded-full bg-slate-100">
                <motion.div className="h-2 rounded-full bg-gradient-to-r from-blue-400 to-[#2563EB]" initial={reduce ? false : { width: 0 }} animate={{ width: `${progressPct}%` }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
              </div>
              <motion.div className="absolute top-1/2 -translate-y-1/2" animate={{ left: `calc(${progressPct}% - 14px)` }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                <div className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#2563EB] text-white shadow-md">
                  <TrainFront className="h-3.5 w-3.5" />
                  <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-blue-400/30" />
                </div>
              </motion.div>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1 text-[10px] text-slate-500 sm:text-[11px]">
              {corridorStops.map((s, i) => {
                const active = (i / (corridorStops.length - 1)) * 100 <= progressPct;
                return <div key={s} className={`text-center ${active ? "font-medium text-slate-700" : ""}`}>{s}</div>;
              })}
            </div>
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[1.6fr_1fr]">
          <div className="border-b border-slate-200 lg:border-b-0 lg:border-r">
            <div ref={mapContainerRef} className="h-[420px] w-full" />
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm font-semibold text-slate-900">Live telemetry</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Gauge className="h-3.5 w-3.5" /> Current speed</div>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{data?.speedKmh ?? 320} <span className="text-sm font-medium text-slate-500">km/h</span></p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" /> Next stop</div>
                <p className="mt-2 text-lg font-semibold text-slate-900">{data?.nextStation ?? "Vadodara"}</p>
                <p className="text-xs text-slate-500">Approaching on schedule</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Clock className="h-3.5 w-3.5" /> ETA to destination</div>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {data?.eta ? new Date(data.eta).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "1h 14m"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Radio className="h-3.5 w-3.5" /> Status</div>
                <p className="mt-2 text-sm font-medium text-emerald-700">On corridor • Signal clear</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {data && data.alerts.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800"><AlertTriangle className="h-4 w-4" /> Service alerts</div>
          <ul className="mt-2 space-y-1 text-sm text-amber-800/90">
            {data.alerts.map((a) => <li key={a.id}>• {a.message}</li>)}
          </ul>
        </div>
      )}

      {/* Coach Compass / Seat context */}
      <motion.section initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Coach Compass</p>
            <p className="mt-1 text-sm text-slate-500">Your position on MAHSR-101 • Coach C3</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" /> Your seat</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-200" /> Available</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-100 ring-1 ring-emerald-300" /> Luggage</span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[760px] rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-20 w-24 items-center justify-center rounded-l-[2rem] rounded-r-xl bg-white border border-slate-200 text-xs font-medium text-slate-500">
                Nose
              </div>
              <div className="flex-1 rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  <span>Coach C3</span><span>Window side ?</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  {Array.from({ length: 12 }).map((_, col) => {
                    const seatBase = col * 4 + 1;
                    const seats = [seatBase, seatBase + 1, seatBase + 2, seatBase + 3];
                    return (
                      <div key={col} className="flex flex-col items-center gap-1.5">
                        <div className="flex gap-1">
                          {seats.slice(0, 2).map((n) => {
                            const mine = n === 42;
                            return <div key={n} title={`Seat ${n}`} className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-semibold tabular-nums ${mine ? "bg-[#2563EB] text-white shadow-sm shadow-blue-600/30 ring-2 ring-blue-200" : "bg-slate-100 text-slate-500"}`}>{n}</div>;
                          })}
                        </div>
                        <div className="h-3 w-full rounded-sm bg-slate-50" />
                        <div className="flex gap-1">
                          {seats.slice(2).map((n) => {
                            const mine = n === 42;
                            return <div key={n} title={`Seat ${n}`} className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-semibold tabular-nums ${mine ? "bg-[#2563EB] text-white shadow-sm shadow-blue-600/30 ring-2 ring-blue-200" : "bg-slate-100 text-slate-500"}`}>{n}</div>;
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex h-20 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[10px] text-slate-500">
                <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-700 ring-1 ring-emerald-200">Luggage</span>
                <span>Door</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] px-4 py-3 text-sm">
            <span className="font-semibold text-[#2563EB]">Your seat: 42 (Window)</span>
            <span className="ml-2 text-slate-600">Coach C3 • Near luggage rack • Quiet zone</span>
          </div>
        </div>
      </motion.section>
    </div>
  );
}