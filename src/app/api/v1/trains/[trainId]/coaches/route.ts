import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { coaches, seats } from "@/server/db/schema";

export async function GET(_request: Request, ctx: { params: Promise<{ trainId: string }> }) {
  try {
    const { trainId: trainIdParam } = await ctx.params;
    const trainId = Number(trainIdParam);
    const trainCoaches = await db.select().from(coaches).where(eq(coaches.trainId, trainId));

    const result = await Promise.all(
      trainCoaches.map(async (coach) => {
        const coachSeats = await db.select().from(seats).where(eq(seats.coachId, coach.id));
        return { ...coach, seats: coachSeats };
      })
    );

    return NextResponse.json({ coaches: result });
  } catch (err) {
    console.error("Coaches error:", err);
    return NextResponse.json({ error: "Failed to load coaches" }, { status: 500 });
  }
}