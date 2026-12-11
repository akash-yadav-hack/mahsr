"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Accessibility, Compass, Navigation } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface StationNode {
  id: string;
  label: string;
  type: string;
  x: number;
  y: number;
}

interface StationEdge {
  from: string;
  to: string;
  distanceMeters: number;
  accessible: boolean;
}

export default function CoachCompassPage() {
  const [fromId, setFromId] = useState("entrance");
  const [toId, setToId] = useState("coach_e1");
  const [accessibleOnly, setAccessibleOnly] = useState(false);

  const { data: mapData } = useQuery({
    queryKey: ["station-map"],
    queryFn: () => apiFetch<{ nodes: StationNode[]; edges: StationEdge[] }>("/navigation/map"),
  });

  const { data: routeData } = useQuery({
    queryKey: ["station-route", fromId, toId, accessibleOnly],
    queryFn: () =>
      apiFetch<{ path: StationNode[]; totalDistanceMeters: number }>(
        `/navigation/route?from=${fromId}&to=${toId}&accessible=${accessibleOnly}`
      ),
  });

  const nodeMap = new Map(mapData?.nodes.map((n) => [n.id, n]) ?? []);
  const pathIds = new Set(routeData?.path.map((n) => n.id) ?? []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Coach Compass – Station Navigation</h1>
        <p className="text-sm text-slate-600">
          Interactive indoor station map with Dijkstra shortest-path &amp; accessible routing.
        </p>
      </div>

      {/* Controls */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-600">Start Location</label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {mapData?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Destination</label>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {mapData?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => setAccessibleOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <Accessibility className="h-4 w-4 text-blue-600" />
            <span>Step-Free / Accessible Route</span>
          </label>
        </div>
      </div>

      {/* Interactive Indoor SVG Map */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Compass className="h-4 w-4 text-blue-600" />
            <span>Indoor Station Map</span>
          </div>
          {routeData && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Total Distance: {routeData.totalDistanceMeters}m
            </span>
          )}
        </div>

        <svg viewBox="0 0 640 380" className="w-full rounded-lg border border-slate-100 bg-slate-50">
          {/* Edges */}
          {mapData?.edges.map((edge) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;
            const onPath = pathIds.has(edge.from) && pathIds.has(edge.to);
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={onPath ? "#2563eb" : "#cbd5e1"}
                strokeWidth={onPath ? 4 : 2}
                strokeDasharray={edge.accessible ? undefined : "4 4"}
              />
            );
          })}

          {/* Nodes */}
          {mapData?.nodes.map((node) => {
            const onPath = pathIds.has(node.id);
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={onPath ? 12 : 9}
                  fill={onPath ? "#2563eb" : "#ffffff"}
                  stroke={onPath ? "#1d4ed8" : "#64748b"}
                  strokeWidth={2.5}
                />
                <text
                  x={node.x}
                  y={node.y - 16}
                  textAnchor="middle"
                  className="fill-slate-700 text-[11px] font-medium"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Step-by-step Directions */}
      {routeData && routeData.path.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Navigation className="h-4 w-4 text-blue-600" />
            <span>Turn-by-Turn Directions</span>
          </div>
          <ol className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-700">
            {routeData.path.map((step, i) => (
              <li key={step.id} className="flex items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
                  {step.label}
                </span>
                {i < routeData.path.length - 1 && <span className="text-slate-400">&rarr;</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
