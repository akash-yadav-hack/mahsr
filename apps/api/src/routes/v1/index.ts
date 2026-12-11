import { Router } from "express";
import { APP_NAME } from "@mahsr/shared";
import dashboardRouter from "./dashboard";
import trainsRouter from "./trains";
import bookingsRouter from "./bookings";
import profileRouter from "./profile";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: `${APP_NAME} API`,
    timestamp: new Date().toISOString(),
  });
});

router.use("/dashboard", dashboardRouter);
router.use("/trains", trainsRouter);
router.use("/bookings", bookingsRouter);
router.use("/profile", profileRouter);

export default router;
