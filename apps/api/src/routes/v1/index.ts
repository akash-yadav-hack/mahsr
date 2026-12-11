import { Router } from "express";
import { APP_NAME } from "@mahsr/shared";
import dashboardRouter from "./dashboard";
import trainsRouter from "./trains";
import bookingsRouter from "./bookings";
import profileRouter from "./profile";
import trackingRouter from "./tracking";
import navigationRouter from "./navigation";
import foodRouter from "./food";
import assistanceRouter from "./assistance";
import copilotRouter from "./copilot";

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
router.use("/tracking", trackingRouter);
router.use("/navigation", navigationRouter);
router.use("/food", foodRouter);
router.use("/assistance", assistanceRouter);
router.use("/copilot", copilotRouter);

export default router;
