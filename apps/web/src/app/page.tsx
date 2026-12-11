import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  QrCode,
  ShieldCheck,
  TrainFront,
  Utensils,
} from "lucide-react";

const highlights = [
  { label: "Corridor Length", value: "508 km", icon: MapPin },
  { label: "Top Speed", value: "320 km/h", icon: TrainFront },
  { label: "Travel Time", value: "~2h 07m", icon: Clock },
  { label: "Smart Stations", value: "12 Hubs", icon: ShieldCheck },
];

const quickFeatures = [
  {
    title: "Journey Twin – Digital Pass",
    description: "Generate QR-based demo tickets with offline access and instant platform details.",
    icon: QrCode,
  },
  {
    title: "Coach Compass",
    description: "Indoor station navigation to your platform, coach, lifts, and accessible routes.",
    icon: Compass,
  },
  {
    title: "Onboard Food & Assistance",
    description: "Order meals directly to your seat or request wheelchair and staff support.",
    icon: Utensils,
  },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/30">
              Mumbai – Ahmedabad High-Speed Rail
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Your Complete High-Speed Rail Journey, Connected.
            </h1>
            <p className="mt-5 text-lg text-slate-300">
              Search trains, book seats, carry an offline QR digital pass, navigate stations with
              Coach Compass, and track your bullet train live.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                Explore Features
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Corridor Highlights */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {highlights.map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <item.icon className="h-6 w-6 text-blue-600" />
              <p className="mt-3 text-2xl font-bold text-slate-900">{item.value}</p>
              <p className="text-sm text-slate-600">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Capabilities */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">Built for Every Step of Your Trip</h2>
            <p className="mt-2 text-slate-600">
              From pre-trip planning to station arrival and onboard comfort.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {quickFeatures.map((feat) => (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <feat.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{feat.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
