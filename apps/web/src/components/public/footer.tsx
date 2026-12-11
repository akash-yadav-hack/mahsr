import Link from "next/link";
import { TrainFront } from "lucide-react";
import { APP_NAME } from "@mahsr/shared";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <TrainFront className="h-4 w-4" />
              </span>
              <span className="text-lg">{APP_NAME}</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-400">
              Smart passenger platform for the Mumbai–Ahmedabad High-Speed Rail corridor. Plan
              journeys, access digital QR passes, navigate stations, and track trains in real time.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white">
                  About MAHSR Connect
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-white">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Support</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/faqs" className="hover:text-white">
                  Help &amp; FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Passenger Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} {APP_NAME}. Demo passenger platform for Mumbai–Ahmedabad
          High-Speed Rail.
        </div>
      </div>
    </footer>
  );
}
