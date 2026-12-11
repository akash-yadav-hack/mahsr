import type { Metadata } from "next";
import { APP_NAME } from "@/lib/shared";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/public/navbar";
import { Footer } from "@/components/public/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_NAME} — Smart Passenger Platform`,
  description: "Mumbai–Ahmedabad High-Speed Rail smart passenger platform for booking, tracking, and station navigation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 antialiased">
        <Providers>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}