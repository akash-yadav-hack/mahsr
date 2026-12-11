import { APP_NAME } from "@mahsr/shared";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">{APP_NAME}</h1>
      <p className="mt-3 max-w-xl text-slate-600">
        Smart Passenger Platform for the Mumbai–Ahmedabad High-Speed Rail.
      </p>
    </main>
  );
}
