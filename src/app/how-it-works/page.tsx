const steps = [
  {
    step: "01",
    title: "Search & Book Your Train",
    description:
      "Select your origin and destination along the Mumbaiâ€“Ahmedabad corridor, pick a schedule, and choose your preferred coach and seat.",
  },
  {
    step: "02",
    title: "Get Your Journey Twin QR Pass",
    description:
      "Receive an instant QR-based digital journey pass saved offline in your browser for quick station entry.",
  },
  {
    step: "03",
    title: "Navigate with Coach Compass",
    description:
      "Use interactive indoor station maps to find your entrance, platform, coach position, washrooms, lifts, and accessible routes.",
  },
  {
    step: "04",
    title: "Track Live & Enjoy Onboard Services",
    description:
      "Follow real-time train speed and ETA, order food to your seat, request assistance, or ask Passenger Copilot for help.",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold text-slate-900">How It Works</h1>
      <p className="mt-3 text-lg text-slate-600">
        Four simple steps from planning your trip to arriving at your destination.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {steps.map((item) => (
          <div key={item.step} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="text-sm font-bold text-blue-600">STEP {item.step}</span>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
