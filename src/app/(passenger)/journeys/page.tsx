"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Calendar, CheckCircle2, User, Utensils } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ProfileResponse {
  profile: { id: string; name: string; email: string; phone: string | null; role: string } | null;
  bookings: Array<{
    id: number;
    pnr: string;
    journeyDate: string;
    passengerName: string;
    farePaidInr: number;
    status: string;
  }>;
  foodOrders: Array<{
    id: number;
    totalInr: number;
    coachNumber: string;
    seatNumber: string;
    status: string;
  }>;
}

export default function MyJourneysPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savedMsg, setSavedMsg] = useState(false);
  const [notifyAlerts, setNotifyAlerts] = useState(true);
  const [notifyFood, setNotifyFood] = useState(true);

  const { data, isLoading } = useQuery({
    queryKey: ["profile-journeys"],
    queryFn: () => apiFetch<ProfileResponse>("/profile"),
  });

  useEffect(() => {
    if (data?.profile) {
      setName(data.profile.name);
      setPhone(data.profile.phone ?? "");
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch("/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, phone }),
      }),
    onSuccess: () => {
      setSavedMsg(true);
      queryClient.invalidateQueries({ queryKey: ["profile-journeys"] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/bookings/${id}/cancel`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile-journeys"] });
    },
  });

  const upcoming = data?.bookings.filter((b) => b.status === "confirmed") ?? [];
  const past = data?.bookings.filter((b) => b.status !== "confirmed") ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile &amp; My Journeys</h1>
        <p className="text-sm text-slate-600">
          Manage your profile, upcoming &amp; past bookings, food orders, and notifications.
        </p>
      </div>

      {isLoading && <p className="text-sm text-slate-500">Loading profile...</p>}

      {/* Profile Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-base font-semibold text-slate-900">Passenger Profile</h2>
        </div>

        {savedMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-xs text-green-700">
            <CheckCircle2 className="h-4 w-4" /> Profile updated.
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-600">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Email</label>
            <input
              value={data?.profile?.email ?? ""}
              disabled
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => updateMutation.mutate()}
          disabled={updateMutation.isPending}
          className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
        >
          {updateMutation.isPending ? "Saving..." : "Save Profile"}
        </button>
      </div>

      {/* Upcoming Journeys */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-base font-semibold text-slate-900">
            Upcoming Journeys ({upcoming.length})
          </h2>
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No upcoming journeys.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {upcoming.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">PNR: {b.pnr}</p>
                  <p className="text-xs text-slate-600">
                    {b.passengerName} Â· {b.journeyDate} Â· â‚¹{b.farePaidInr}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => cancelMutation.mutate(b.id)}
                  className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Previous / Cancelled Journeys & Food History */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Previous &amp; Cancelled ({past.length})
          </h2>
          {past.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No past bookings.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {past.map((b) => (
                <li key={b.id} className="flex justify-between rounded-xl bg-slate-50 p-3">
                  <span>
                    {b.pnr} ({b.journeyDate})
                  </span>
                  <span className="capitalize text-slate-500">{b.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-semibold text-slate-900">
              Food Order History ({data?.foodOrders.length ?? 0})
            </h2>
          </div>
          {!data?.foodOrders.length ? (
            <p className="mt-3 text-sm text-slate-500">No food orders yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {data.foodOrders.map((o) => (
                <li key={o.id} className="flex justify-between rounded-xl bg-slate-50 p-3">
                  <span>
                    Coach {o.coachNumber}, Seat {o.seatNumber} Â· â‚¹{o.totalInr}
                  </span>
                  <span className="capitalize text-slate-600">{o.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Notification Settings */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-base font-semibold text-slate-900">Notification Settings</h2>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={notifyAlerts}
              onChange={(e) => setNotifyAlerts(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
            />
            <span>Train delay &amp; platform change alerts</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={notifyFood}
              onChange={(e) => setNotifyFood(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
            />
            <span>Food order &amp; assistance status updates</span>
          </label>
        </div>
      </div>
    </div>
  );
}
