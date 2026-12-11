import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db";
import { assistanceRequests } from "../../db/schema";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { getIO } from "../../lib/socket";

const router = Router();

const createAssistanceSchema = z.object({
  type: z.enum(["wheelchair", "senior_citizen", "staff_support", "emergency"]),
  stationId: z.number().int().positive().optional(),
  notes: z.string().optional(),
});

router.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const requests = await db
      .select()
      .from(assistanceRequests)
      .where(eq(assistanceRequests.userId, req.user!.id))
      .orderBy(desc(assistanceRequests.createdAt));

    res.json({ requests });
  } catch (err) {
    console.error("Get assistance error:", err);
    res.status(500).json({ error: "Failed to load assistance requests" });
  }
});

router.post(
  "/",
  requireAuth,
  validateBody(createAssistanceSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { type, stationId, notes } = req.body;
      const [created] = await db
        .insert(assistanceRequests)
        .values({
          userId: req.user!.id,
          stationId: stationId ?? null,
          type,
          notes: notes ?? null,
          status: "requested",
        })
        .returning();

      getIO().to(`user:${req.user!.id}`).emit("assistance:update", created);
      res.status(201).json({ request: created });
    } catch (err) {
      console.error("Create assistance error:", err);
      res.status(500).json({ error: "Failed to submit assistance request" });
    }
  }
);

export default router;
