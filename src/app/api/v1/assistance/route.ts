import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import { assistanceRequests } from "@/server/db/schema";
import { isAuthError, requireAuthUser } from "@/server/lib/auth-guard";

const createAssistanceSchema = z.object({
  type: z.enum(["wheelchair", "senior_citizen", "staff_support", "emergency"]),
  stationId: z.number().int().positive().optional(),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const requests = await db
      .select()
      .from(assistanceRequests)
      .where(eq(assistanceRequests.userId, userOrRes.id))
      .orderBy(desc(assistanceRequests.createdAt));

    return NextResponse.json({ requests });
  } catch (err) {
    console.error("Get assistance error:", err);
    return NextResponse.json({ error: "Failed to load assistance requests" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const body = await request.json();
    const parsed = createAssistanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }
    const { type, stationId, notes } = parsed.data;
    const [created] = await db
      .insert(assistanceRequests)
      .values({
        userId: userOrRes.id,
        stationId: stationId ?? null,
        type,
        notes: notes ?? null,
        status: "requested",
      })
      .returning();

    // Realtime socket removed for pure-Next MVP; UI can poll/refetch.
    return NextResponse.json({ request: created }, { status: 201 });
  } catch (err) {
    console.error("Create assistance error:", err);
    return NextResponse.json({ error: "Failed to submit assistance request" }, { status: 500 });
  }
}