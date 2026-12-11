"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Accessibility, AlertCircle, CheckCircle2, HeartHandshake, UserCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

const assistanceTypes = [
  { id: "wheelchair", label: "Wheelchair Assistance", icon: Accessibility },
  { id: "senior_citizen", label: "Senior Citizen Support", icon: HeartHandshake },
  { id: "staff_support", label: "Station Staff Support", icon: UserCheck },
  { id: "emergency", label: "Emergency Help", icon: AlertCircle },
] as const;

export default function PassengerAssistancePage() {
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] =
    useState<(typeof assistanceTypes)[number]["id"]>("wheelchair");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { data } = useQuery({
    queryKey: ["assistance-requests"],
    queryFn: () =>
      apiFetch<{
        requests: Array<{
          id: number;
          type: string;
          notes: string | null;
          status: string;
          createdAt: string;
        }>;
      }>("/assistance"),
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      apiFetch("/assistance", {
        method: "POST",
        body: JSON.stringify({ type: selectedType, notes }),
      }),
    onSuccess: () => {
      setNotes("");
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["assistance-requests"] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Passenger Assistance</h1>
        <p className="text-sm text-slate-600">
          Request wheelchair, senior citizen, station staff, or emergency support.
        </p>
      </div>

      {submitted && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4" /> Your assistance request has been submitted.
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Select Assistance Type</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {assistanceTypes.map((item) => {
            const active = selectedType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedType(item.id)}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-center text-sm font-medium transition ${
                  active
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <item.icon className="h-6 w-6" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-slate-600">
            Additional Notes (coach, platform, or details)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="e.g., Need wheelchair at BKC Main Entrance for Coach E1"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="button"
          onClick={() => submitMutation.mutate()}
          disabled={submitMutation.isPending}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {submitMutation.isPending ? "Submitting..." : "Submit Request"}
        </button>
      </div>

      {/* Status Tracking */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Your Requests</h2>
        {!data?.requests.length ? (
          <p className="mt-2 text-sm text-slate-500">No assistance requests yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {data.requests.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium capitalize text-slate-900">
                    {r.type.replace("_", " ")}
                  </p>
                  {r.notes && <p className="text-xs text-slate-500">{r.notes}</p>}
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                  {r.status.replace("_", " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
