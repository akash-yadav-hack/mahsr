import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import { foodOrders } from "@/server/db/schema";
import { isAuthError, requireAuthUser } from "@/server/lib/auth-guard";

const createOrderSchema = z.object({
  bookingId: z.number().int().positive(),
  restaurantId: z.number().int().positive(),
  coachNumber: z.string().min(1),
  seatNumber: z.string().min(1),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        name: z.string().min(1),
        quantity: z.number().int().positive(),
        priceInr: z.number().int().positive(),
      })
    )
    .min(1),
});

export async function GET(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const orders = await db
      .select()
      .from(foodOrders)
      .where(eq(foodOrders.userId, userOrRes.id))
      .orderBy(desc(foodOrders.createdAt));

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Get food orders error:", err);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }
    const { bookingId, restaurantId, coachNumber, seatNumber, items } = parsed.data;
    const totalInr = items.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);

    const [created] = await db
      .insert(foodOrders)
      .values({
        userId: userOrRes.id,
        bookingId,
        restaurantId,
        items,
        totalInr,
        coachNumber,
        seatNumber,
        status: "placed",
      })
      .returning();

    // Realtime socket removed for pure-Next MVP; UI can poll/refetch.
    return NextResponse.json({ order: created }, { status: 201 });
  } catch (err) {
    console.error("Create food order error:", err);
    return NextResponse.json({ error: "Failed to place food order" }, { status: 500 });
  }
}