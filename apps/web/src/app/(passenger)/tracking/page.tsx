"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { AlertTriangle, Gauge, MapPin, TrainFront } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSocket } from "@/components/providers";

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

export default function LiveTrackingPage() {
  const [trainNumber, setTrainNumber] = useState("MAHSR-101");
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const socket = useSocket();

  const { data } = useQuery({
    queryKey: ["tracking", trainNumber],
    queryFn: () => apiFetch<TrackingResponse>(`/tracking/${trainNumber}`),
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [72.8411, 21.2049],
      zoom: 7,
    });

    mapRef.current = map;
    markerRef.current = new maplibregl.Marker({ color: "#2563eb" })
      .setLngLat([72.8411, 21.2049])
      .addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (data && markerRef.current && mapRef.current) {
      const { lng, lat } = data.currentLocation;
      markerRef.current.setLngLat([lng, lat]);
      mapRef.current.flyTo({ center: [lng, lat], zoom: 8, essential: true });
    }
  }, [data]);

  useEffect(() => {
    if (!socket) return;
    socket.emit("join:train", trainNumber);
    const handler = (payload: { lat: number; lng: number }) => {
      markerRef.current?.setLngLat([payload.lng, payload.lat]);
    };
    socket.on("train:location", handler);
    return () => {
      socket.off("train:location", handler);
    };
  }, [socket, trainNumber]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Journey &amp; Train Tracking</h1>
          <p className="text-sm text-slate-600">
            Simulated GPS position, speed, ETA, and platform alerts.
          </p>
        </div>
        <select
          value={trainNumber}
          onChange={(e) => setTrainNumber(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="MAHSR-101">MAHSR-101 · Shinkansen Rapid</option>
          <option value="MAHSR-102">MAHSR-102 · Sabarmati Express</option>
          <option value="MAHSR-201">MAHSR-201 · Mumbai Bullet</option>
        </select>
      </div>

      {/* Stats */}
      {data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Gauge className="h-4 w-4 text-blue-600" /> Speed
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">{data.speedKmh} km/h</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <MapPin className="h-4 w-4 text-blue-600" /> Next Station
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">{data.nextStation}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <TrainFront className="h-4 w-4 text-blue-600" /> Status &amp; ETA
            </div>
            <p className="mt-1 text-2xl font-bold capitalize text-green-600">
              {data.status.replace("_", " ")} · {data.eta}
            </p>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div ref={mapContainerRef} className="h-96 w-full" />
      </div>

      {/* Alerts */}
      {data?.alerts.length ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle className="h-4 w-4" /> Live Alerts
          </div>
          <ul className="mt-2 space-y-1 text-sm text-amber-700">
            {data.alerts.map((a) => (
              <li key={a.id}>{a.message}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
