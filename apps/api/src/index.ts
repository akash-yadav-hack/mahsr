import "./load-env";
import { createServer } from "node:http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { toNodeHandler } from "better-auth/node";
import { APP_NAME } from "@mahsr/shared";
import { auth } from "./lib/auth";
import { openApiSpec } from "./lib/swagger";
import { initSocket } from "./lib/socket";
import v1Router from "./routes/v1";

const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT ?? 4000);
const corsOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
const corsOrigin = corsOrigins.length === 1 ? corsOrigins[0]! : corsOrigins;

// Security & CORS
app.use(helmet());
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

// Better Auth handler (must be mounted before express.json)
app.all("/api/auth/*splat", toNodeHandler(auth));

// Body parsing
app.use(express.json());

// Swagger API Docs
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Versioned REST API
app.use("/api/v1", v1Router);

// Initialize Socket.IO
initSocket(httpServer);

httpServer.listen(port, () => {
  console.log(`${APP_NAME} API running at http://localhost:${port}`);
  console.log(`Swagger Docs available at http://localhost:${port}/api/docs`);
});