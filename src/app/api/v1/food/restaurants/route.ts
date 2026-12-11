import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { menuItems, restaurants } from "@/server/db/schema";

export async function GET() {
  try {
    const allRestaurants = await db.select().from(restaurants);
    const result = await Promise.all(
      allRestaurants.map(async (r) => {
        const items = await db.select().from(menuItems).where(eq(menuItems.restaurantId, r.id));
        return { ...r, menuItems: items };
      })
    );
    return NextResponse.json({ restaurants: result });
  } catch (err) {
    console.error("Restaurants error:", err);
    return NextResponse.json({ error: "Failed to load restaurants" }, { status: 500 });
  }
}