import { CheckCircle2, TrainFront } from "lucide-react";

const pillars = [
  "Seamless end-to-end digital ticketing and QR-based station entry",
  "Accessible indoor station navigation for every passenger",
  "Real-time train location, speed, and platform updates",
  "Integrated onboard catering and passenger assistance",
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 text-blue-600">
        <TrainFront className="h-7 w-7" />
        <span className="text-sm font-semibold uppercase tracking-wider">About Us</span>
      </div>
      <h1 className="mt-3 text-4xl font-bold text-slate-900">About MAHSR Connect</h1>
      <p className="mt-4 text-lg text-slate-600">
        MAHSR Connect is a smart passenger platform designed for the Mumbaiâ€“Ahmedabad High-Speed
        Rail (MAHSR) corridor. It unifies ticket booking, digital journey passes, indoor station
        wayfinding, live train tracking, and onboard services into a single experience.
      </p>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Our Core Pillars</h2>
        <ul className="mt-4 space-y-3">
          {pillars.map((pillar) => (
            <li key={pillar} className="flex items-start gap-3 text-slate-700">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <span>{pillar}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
