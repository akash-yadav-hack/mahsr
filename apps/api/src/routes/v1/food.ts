import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db";
import { foodOrders, menuItems, restaurants } from "../../db/schema";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { getIO } from "../../lib/socket";

const router = Router();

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

router.get("/restaurants", async (_req, res) => {
  try {
    const allRestaurants = await db.select().from(restaurants);
    const result = await Promise.all(
      allRestaurants.map(async (r) => {
        const items = await db
          .select()
          .from(menuItems)
          .where(eq(menuItems.restaurantId, r.id));
        return { ...r, menuItems: items };
      })
    );
    res.json({ restaurants: result });
  } catch (err) {
    console.error("Restaurants error:", err);
    res.status(500).json({ error: "Failed to load restaurants" });
  }
});

router.get("/orders", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const orders = await db
      .select()
      .from(foodOrders)
      .where(eq(foodOrders.userId, req.user!.id))
      .orderBy(desc(foodOrders.createdAt));

    res.json({ orders });
  } catch (err) {
    console.error("Get food orders error:", err);
    res.status(500).json({ error: "Failed to load orders" });
  }
});

router.post(
  "/orders",
  requireAuth,
  validateBody(createOrderSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { bookingId, restaurantId, coachNumber, seatNumber, items } = req.body;
      const totalInr = items.reduce(
        (sum: number, item: { priceInr: number; quantity: number }) =>
          sum + item.priceInr * item.quantity,
        0
      );

      const [created] = await db
        .insert(foodOrders)
        .values({
          userId: req.user!.id,
          bookingId,
          restaurantId,
          items,
          totalInr,
          coachNumber,
          seatNumber,
          status: "placed",
        })
        .returning();

      getIO().to(`user:${req.user!.id}`).emit("order:status", created);
      res.status(201).json({ order: created });
    } catch (err) {
      console.error("Create food order error:", err);
      res.status(500).json({ error: "Failed to place food order" });
    }
  }
);

export default router;
