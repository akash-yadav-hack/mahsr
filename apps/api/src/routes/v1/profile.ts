import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db";
import { bookings, foodOrders, users } from "../../db/schema";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
});

router.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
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

    res.json({
      profile: user
        ? { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        : null,
      bookings: userBookings,
      foodOrders: userFoodOrders,
    });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "Failed to load profile" });
  }
});

router.patch(
  "/",
  requireAuth,
  validateBody(updateProfileSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { name, phone } = req.body;
      const [updated] = await db
        .update(users)
        .set({ name, phone: phone ?? null, updatedAt: new Date() })
        .where(eq(users.id, req.user!.id))
        .returning();

      res.json({ profile: updated });
    } catch (err) {
      console.error("Update profile error:", err);
      res.status(500).json({ error: "Failed to update profile" });
    }
  }
);

export default router;
