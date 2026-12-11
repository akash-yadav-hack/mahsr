import { Router } from "express";
import { APP_NAME } from "@mahsr/shared";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: `${APP_NAME} API`,
    timestamp: new Date().toISOString(),
  });
});

export default router;
