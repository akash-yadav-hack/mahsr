import {
  Accessibility,
  Bot,
  Compass,
  Map,
  QrCode,
  Ticket,
  Utensils,
} from "lucide-react";

const features = [
  {
    title: "Journey Planner & Ticket Booking",
    description: "Search Mumbaiâ€“Ahmedabad trains, compare fares, and pick your coach and seat.",
    icon: Ticket,
  },
  {
    title: "Journey Twin â€“ Digital Pass",
    description: "QR-based demo ticket with offline IndexedDB storage and instant verification.",
    icon: QrCode,
  },
  {
    title: "Coach Compass â€“ Station Navigation",
    description: "Interactive indoor station maps with shortest and accessible routes to your coach.",
    icon: Compass,
  },
  {
    title: "Live Journey & Train Tracking",
    description: "Simulated real-time train location, speed, ETA, and platform change alerts.",
    icon: Map,
  },
  {
    title: "Onboard Food Ordering",
    description: "Browse station & onboard menus, add to cart, and get delivery to your seat.",
    icon: Utensils,
  },
  {
    title: "Passenger Assistance",
    description: "Request wheelchair, senior citizen, staff support, or emergency help anytime.",
    icon: Accessibility,
  },
  {
    title: "Passenger Copilot",
    description: "Rule-based journey assistant for schedules, station info, and booking help.",
    icon: Bot,
  },
];

export default function FeaturesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold text-slate-900">Platform Features</h1>
        <p className="mt-3 text-lg text-slate-600">
          Everything you need for a smooth, connected high-speed rail journey.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((item) => (
          <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <item.icon className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
