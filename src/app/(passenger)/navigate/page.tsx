"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { Accessibility, Compass, Navigation, TrainFront, MapPin, Info } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface StationNode { id: string; label: string; type: string; x: number; y: number; }
interface StationEdge { from: string; to: string; distanceMeters: number; accessible: boolean; }

export default function CoachCompassPage() {
  const [fromId, setFromId] = useState("entrance");
  const [toId, setToId] = useState("coach_e1");
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const reduce = useReducedMotion();

  const { data: mapData } = useQuery({
    queryKey: ["station-map"],
    queryFn: () => apiFetch<{ nodes: StationNode[]; edges: StationEdge[] }>("/navigation/map"),
  });

  const { data: routeData } = useQuery({
    queryKey: ["station-route", fromId, toId, accessibleOnly],
    queryFn: () => apiFetch<{ path: StationNode[]; totalDistanceMeters: number }>(`/navigation/route?from=${fromId}&to=${toId}&accessible=${accessibleOnly}`),
  });

  const nodeMap = useMemo(() => new Map(mapData?.nodes.map((n) => [n.id, n]) ?? []), [mapData]);
  const pathIds = useMemo(() => new Set(routeData?.path.map((n) => n.id) ?? []), [routeData]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#2563EB]">Station navigation</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Coach Compass</h1>
        <p className="text-sm text-slate-600">Find the fastest route inside the station to your coach, platform, or amenities.</p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[1fr_1fr_auto]">
        <div>
          <label className="block text-xs font-medium text-slate-600">Start location</label>
          <div className="relative mt-1.5">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10">
              {mapData?.nodes.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">Destination</label>
          <div className="relative mt-1.5">
            <TrainFront className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select value={toId} onChange={(e) => setToId(e.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10">
              {mapData?.nodes.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
          </div>
        </div>
        <div className="flex items-end">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <input type="checkbox" checked={accessibleOnly} onChange={(e) => setAccessibleOnly(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-blue-500/20" />
            <Accessibility className="h-4 w-4 text-[#2563EB]" />
            <span>Step-free route</span>
          </label>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <motion.section initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Compass className="h-4 w-4 text-[#2563EB]" />
              <span>Indoor station map</span>
            </div>
            {routeData && (
              <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB] tabular-nums">
                {routeData.totalDistanceMeters} m • {Math.max(1, Math.round(routeData.totalDistanceMeters / 70))} min walk
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
            <svg viewBox="0 0 640 380" className="w-full">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="640" height="380" fill="url(#grid)" />
              {/* platform blocks for context */}
              <rect x="430" y="35" width="170" height="18" rx="4" fill="#DBEAFE" opacity="0.8" />
              <rect x="430" y="255" width="170" height="18" rx="4" fill="#DBEAFE" opacity="0.8" />
              <text x="515" y="48" textAnchor="middle" fontSize="9" fill="#2563EB" fontWeight="600">Platform 3</text>
              <text x="515" y="268" textAnchor="middle" fontSize="9" fill="#2563EB" fontWeight="600">Platform 4</text>

              {mapData?.edges.map((edge) => {
                const a = nodeMap.get(edge.from);
                const b = nodeMap.get(edge.to);
                if (!a || !b) return null;
                const onPath = pathIds.has(edge.from) && pathIds.has(edge.to);
                return (
                  <line key={`${edge.from}-${edge.to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke={onPath ? "#2563EB" : "#CBD5E1"} strokeWidth={onPath ? 5 : 2}
                    strokeLinecap="round" strokeDasharray={edge.accessible ? undefined : "5 4"} opacity={onPath ? 1 : 0.9} />
                );
              })}

              {mapData?.nodes.map((node) => {
                const onPath = pathIds.has(node.id);
                const isEndpoint = node.id === fromId || node.id === toId;
                return (
                  <g key={node.id}>
                    {isEndpoint && <circle cx={node.x} cy={node.y} r="16" fill="#2563EB" opacity="0.1" />}
                    <circle cx={node.x} cy={node.y} r={onPath ? 10 : 7} fill={onPath ? "#2563EB" : "#FFFFFF"} stroke={onPath ? "#1D4ED8" : "#94A3B8"} strokeWidth={2} />
                    {isEndpoint && <circle cx={node.x} cy={node.y} r="3" fill="#FFFFFF" />}
                    <text x={node.x} y={node.y - 14} textAnchor="middle" fontSize="10" fill={onPath ? "#0F172A" : "#475569"} fontWeight={onPath ? 600 : 500} fontFamily="Plus Jakarta Sans, sans-serif">
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-5 rounded-full bg-[#2563EB]" /> Suggested route</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 border-t-2 border-dashed border-slate-300" /> Stairs-only segment</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-slate-400 bg-white" /> Station point</span>
          </div>
        </motion.section>

        <div className="space-y-6">
          <motion.section initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Navigation className="h-4 w-4 text-[#2563EB]" />
              <span>Turn-by-turn directions</span>
            </div>
            {routeData?.path?.length ? (
              <ol className="mt-4 space-y-3">
                {routeData.path.map((step, i) => {
                  const isLast = i === routeData.path.length - 1;
                  return (
                    <li key={step.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${isLast ? "bg-[#2563EB] text-white" : "bg-[#EFF6FF] text-[#2563EB]"}`}>{i + 1}</span>
                        {!isLast && <span className="mt-1 h-full w-px bg-slate-200" />}
                      </div>
                      <div className="pb-2">
                        <p className={`text-sm ${isLast ? "font-semibold text-slate-900" : "text-slate-700"}`}>{step.label}</p>
                        <p className="text-xs text-slate-500">{i === 0 ? "Start here" : isLast ? "You’ve arrived" : "Continue"}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-500">Select a start and destination to see directions.</p>
            )}
          </motion.section>

          <div className="rounded-2xl border border-blue-100 bg-[#EFF6FF] p-4 text-sm text-slate-700">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 text-[#2563EB]" />
              <p><span className="font-medium text-slate-900">Coach Compass tip:</span> Enable <span className="font-medium">Step-free route</span> to avoid stairs and prefer lifts/ramps.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Coach schematic */}
      <motion.section initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Coach schematic</p>
            <p className="mt-1 text-sm text-slate-500">Coach C3 layout — your booked seat is highlighted.</p>
          </div>
          <div className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">Seat 42 • Window</div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[760px] rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-20 w-24 items-center justify-center rounded-l-[2rem] rounded-r-xl border border-slate-200 bg-white text-xs font-medium text-slate-500">Nose</div>
              <div className="flex-1 rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-slate-400"><span>Coach C3</span><span>Aisle</span><span>Window</span></div>
                <div className="grid grid-cols-12 gap-2">
                  {Array.from({ length: 12 }).map((_, col) => {
                    const base = col * 4 + 1;
                    const top = [base, base + 1];
                    const bottom = [base + 2, base + 3];
                    return (
                      <div key={col} className="flex flex-col items-center gap-1.5">
                        <div className="flex gap-1">{top.map((n) => <div key={n} className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-semibold tabular-nums ${n === 42 ? "bg-[#2563EB] text-white ring-2 ring-blue-200 shadow-sm" : "bg-slate-100 text-slate-500"}`}>{n}</div>)}</div>
                        <div className="h-3 w-full rounded-sm bg-slate-50" />
                        <div className="flex gap-1">{bottom.map((n) => <div key={n} className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-semibold tabular-nums ${n === 42 ? "bg-[#2563EB] text-white ring-2 ring-blue-200 shadow-sm" : "bg-slate-100 text-slate-500"}`}>{n}</div>)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex h-20 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[10px] text-slate-500">
                <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-700 ring-1 ring-emerald-200">Luggage</span>
                <span>Restroom</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}