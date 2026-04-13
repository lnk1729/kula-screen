import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { KulaClient } from "./kula/client.js";
import { jobRoutes } from "./routes/jobs.js";
import { sessionRoutes } from "./routes/sessions.js";
import { resultRoutes } from "./routes/results.js";
import { uploadRoutes } from "./routes/upload.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sessionsDir = path.resolve(__dirname, "../../sessions");

export function createApp() {
  const app = express();
  const kulaClient = new KulaClient(config.kulaApiKey);

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API routes
  app.use("/api/jobs", jobRoutes(kulaClient));
  app.use("/api/sessions", sessionRoutes(sessionsDir, config.kulaApiKey));
  app.use("/api/results", resultRoutes(sessionsDir, kulaClient));
  app.use("/api/upload", uploadRoutes(sessionsDir));

  // Production: serve Vite build output
  if (process.env.NODE_ENV === "production") {
    const clientDist = path.resolve(__dirname, "../../dist/client");
    app.use(express.static(clientDist));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  return app;
}
