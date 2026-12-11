import Link from "next/link";
import { TrainFront } from "lucide-react";
import { APP_NAME } from "@/lib/shared";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                <TrainFront className="h-4 w-4" />
              </span>
              <span className="text-lg tracking-tight">{APP_NAME}</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              Smart passenger platform for the Mumbai–Ahmedabad High-Speed Rail corridor. Plan journeys, carry digital QR passes, navigate stations, and track trains in real time.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/features" className="hover:text-[#2563EB]">Features</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[#2563EB]">How It Works</Link></li>
              <li><Link href="/faqs" className="hover:text-[#2563EB]">Help & FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-[#2563EB]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Project</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><span className="text-slate-500">Mumbai–Ahmedabad HSR</span></li>
              <li><span className="text-slate-500">Smart Mobility Demo</span></li>
              <li><span className="inline-flex items-center gap-2 text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />All systems normal</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. Demo passenger platform for Mumbai–Ahmedabad High-Speed Rail.</p>
          <p className="tabular-nums">Built for a calmer journey.</p>
        </div>
      </div>
    </footer>
  );
}