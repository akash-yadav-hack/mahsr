import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { bookings } from "@/server/db/schema";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { pnr?: string };
    const pnr = body.pnr;
    if (!pnr) {
      return NextResponse.json({ valid: false, error: "PNR is required" }, { status: 400 });
    }

    const [booking] = await db.select().from(bookings).where(eq(bookings.pnr, pnr)).limit(1);
    if (!booking || booking.status !== "confirmed") {
      return NextResponse.json({ valid: false, status: booking?.status ?? "not_found" });
    }

    return NextResponse.json({
      valid: true,
      booking: {
        pnr: booking.pnr,
        passengerName: booking.passengerName,
        journeyDate: booking.journeyDate,
        status: booking.status,
      },
    });
  } catch (err) {
    console.error("Verify QR error:", err);
    return NextResponse.json({ error: "Failed to verify pass" }, { status: 500 });
  }
}