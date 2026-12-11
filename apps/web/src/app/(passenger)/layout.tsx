import { PassengerShell } from "@/components/passenger/passenger-shell";

export default function PassengerLayout({ children }: { children: React.ReactNode }) {
  return <PassengerShell>{children}</PassengerShell>;
}
