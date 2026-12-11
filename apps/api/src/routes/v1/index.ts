import { Router } from "express";
import { APP_NAME } from "@mahsr/shared";
import dashboardRouter from "./dashboard";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: `${APP_NAME} API`,
    timestamp: new Date().toISOString(),
  });
});

router.use("/dashboard", dashboardRouter);

export default router;
