"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Are the QR passes official railway tickets?",
    a: "No. MAHSR Connect generates demo QR-based digital journey passes for demonstration and smart-travel simulation.",
  },
  {
    q: "Can I access my digital pass without internet?",
    a: "Yes. Your Journey Twin QR pass is cached locally in your browser using IndexedDB so you can view it offline.",
  },
  {
    q: "How does Coach Compass station navigation work?",
    a: "Coach Compass uses custom indoor station maps and graph-based pathfinding (Dijkstra/A*) to guide you to your platform, coach, lifts, and exits.",
  },
  {
    q: "Can I order food to my seat during the journey?",
    a: "Yes. You can browse station and onboard menus, place an order, and track its delivery status directly to your coach and seat.",
  },
];

export default function FaqsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold text-slate-900">Help &amp; FAQs</h1>
      <p className="mt-3 text-lg text-slate-600">
        Answers to common questions about MAHSR Connect.
      </p>

      <div className="mt-8 space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={faq.q} className="rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between px-6 py-4 text-left font-medium text-slate-900"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={cn("h-5 w-5 text-slate-500 transition-transform", isOpen && "rotate-180")}
                />
              </button>
              {isOpen && <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-600">{faq.a}</div>}
            </div>
          );
        })}
      </div>
    </main>
  );
}
