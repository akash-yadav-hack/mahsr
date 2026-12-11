"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, Search, TrainFront } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Station {
  id: number;
  code: string;
  name: string;
  city: string;
}

interface ScheduleItem {
  scheduleId: number;
  departureTime: string;
  arrivalTime: string;
  baseFareInr: number;
  platformNumber: number;
  status: string;
  trainId: number;
  trainNumber: string;
  trainName: string;
  trainType: string;
}

interface CoachWithSeats {
  id: number;
  coachNumber: string;
  coachClass: string;
  seats: Array<{ id: number; seatNumber: string; seatType: string; isAccessible: boolean }>;
}

export default function BookTicketPage() {
  const [originId, setOriginId] = useState<string>("");
  const [destinationId, setDestinationId] = useState<string>("");
  const [journeyDate, setJourneyDate] = useState<string>(
    new Date().toISOString().split("T")[0] ?? "2026-12-15"
  );
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(null);
  const [selectedCoachId, setSelectedCoachId] = useState<number | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<number | null>(null);
  const [passengerName, setPassengerName] = useState("");
  const [passengerAge, setPassengerAge] = useState("28");
  const [confirmedPnr, setConfirmedPnr] = useState<string | null>(null);

  const { data: stationsData } = useQuery({
    queryKey: ["stations"],
    queryFn: () => apiFetch<{ stations: Station[] }>("/trains/stations"),
  });

  const { data: searchData, refetch: searchTrains } = useQuery({
    queryKey: ["train-search", originId, destinationId],
    queryFn: () =>
      apiFetch<{ schedules: ScheduleItem[] }>(
        `/trains/search?originId=${originId}&destinationId=${destinationId}`
      ),
  });

  const { data: coachesData } = useQuery({
    queryKey: ["coaches", selectedSchedule?.trainId],
    enabled: Boolean(selectedSchedule),
    queryFn: () =>
      apiFetch<{ coaches: CoachWithSeats[] }>(`/trains/${selectedSchedule!.trainId}/coaches`),
  });

  const bookMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ booking: { pnr: string } }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          scheduleId: selectedSchedule!.scheduleId,
          coachId: selectedCoachId!,
          seatId: selectedSeatId!,
          journeyDate,
          passengerName,
          passengerAge: Number(passengerAge),
        }),
      }),
    onSuccess: (res) => {
      setConfirmedPnr(res.booking.pnr);
    },
  });

  const activeCoach = coachesData?.coaches.find((c) => c.id === selectedCoachId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Journey Planner &amp; Ticket Booking</h1>
        <p className="text-sm text-slate-600">
          Search Mumbaiâ€“Ahmedabad high-speed trains, choose your coach &amp; seat, and book.
        </p>
      </div>

      {confirmedPnr && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span>
              Booking confirmed! Your PNR is <strong>{confirmedPnr}</strong>.
            </span>
          </div>
          <Link href="/pass" className="font-semibold text-green-700 underline">
            View QR Pass &rarr;
          </Link>
        </div>
      )}

      {/* Search Form */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-600">From</label>
          <select
            value={originId}
            onChange={(e) => setOriginId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Stations</option>
            {stationsData?.stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">To</label>
          <select
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Stations</option>
            {stationsData?.stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Journey Date</label>
          <input
            type="date"
            value={journeyDate}
            onChange={(e) => setJourneyDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => searchTrains()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <Search className="h-4 w-4" />
            Search Trains
          </button>
        </div>
      </div>

      {/* Train Results */}
      <div className="space-y-3">
        {searchData?.schedules.map((item) => (
          <div
            key={item.scheduleId}
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                <TrainFront className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {item.trainNumber} Â· {item.trainName}
                </p>
                <p className="text-xs text-slate-500">
                  Departs {item.departureTime} &rarr; Arrives {item.arrivalTime} Â· Platform{" "}
                  {item.platformNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-lg font-bold text-slate-900">â‚¹{item.baseFareInr}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSchedule(item);
                  setSelectedCoachId(null);
                  setSelectedSeatId(null);
                }}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Select Train
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Coach, Seat & Passenger Details */}
      {selectedSchedule && coachesData && (
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Select Coach &amp; Seat ({selectedSchedule.trainNumber})
          </h2>

          <div className="flex flex-wrap gap-2">
            {coachesData.coaches.map((coach) => (
              <button
                key={coach.id}
                type="button"
                onClick={() => {
                  setSelectedCoachId(coach.id);
                  setSelectedSeatId(null);
                }}
                className={`rounded-xl border px-4 py-2 text-sm font-medium ${
                  selectedCoachId === coach.id
                    ? "border-blue-600 bg-[#EFF6FF] text-blue-700"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {coach.coachNumber} ({coach.coachClass})
              </button>
            ))}
          </div>

          {activeCoach && (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {activeCoach.seats.map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  onClick={() => setSelectedSeatId(seat.id)}
                  className={`rounded-md border py-2 text-xs font-medium ${
                    selectedSeatId === seat.id
                      ? "border-blue-600 bg-[#2563EB] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {seat.seatNumber}
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Passenger Name</label>
              <input
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="Full name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Passenger Age</label>
              <input
                type="number"
                value={passengerAge}
                onChange={(e) => setPassengerAge(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedSeatId || !passengerName || bookMutation.isPending}
            onClick={() => bookMutation.mutate()}
            className="rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            {bookMutation.isPending ? "Confirming..." : "Confirm Booking"}
          </button>

          {bookMutation.error && (
            <p className="text-sm text-red-600">{(bookMutation.error as Error).message}</p>
          )}
        </div>
      )}
    </div>
  );
}
