import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";

import { env } from "./config/env.js";
import { chatRouter } from "./routes/chat.js";

const app = express();

app.use(
  cors({
    origin: env.webOrigin
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    provider: env.chatProvider
  });
});

app.use("/api/chat", chatRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (
    err &&
    typeof err === "object" &&
    "status" in err &&
    "type" in err &&
    (err as { status?: number }).status === 400 &&
    (err as { type?: string }).type === "entity.parse.failed"
  ) {
    res.status(400).json({ error: "Invalid JSON request body." });
    return;
  }

  console.error("Unhandled API error.", err);
  res.status(500).json({ error: "Internal server error." });
});

export { app };
