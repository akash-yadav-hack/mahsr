import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import { bookings, foodOrders, users } from "@/server/db/schema";
import { isAuthError, requireAuthUser } from "@/server/lib/auth-guard";

const updateProfileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
});

export async function GET(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const userId = userOrRes.id;
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const userBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));
    const userFoodOrders = await db
      .select()
      .from(foodOrders)
      .where(eq(foodOrders.userId, userId))
      .orderBy(desc(foodOrders.createdAt));

    return NextResponse.json({
      profile: user
        ? { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        : null,
      bookings: userBookings,
      foodOrders: userFoodOrders,
    });
  } catch (err) {
    console.error("Profile error:", err);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }
    const { name, phone } = parsed.data;
    const [updated] = await db
      .update(users)
      .set({ name, phone: phone ?? null, updatedAt: new Date() })
      .where(eq(users.id, userOrRes.id))
      .returning();

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}