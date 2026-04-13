import { Router } from "express";
import path from "node:path";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { buildSession, getProgress } from "../kula/session-builder.js";
import type { SessionListItem, SessionProgress } from "../../shared/types.js";

export function sessionRoutes(sessionsDir: string, kulaApiKey: string) {
  const router = Router();

  // List all sessions
  router.get("/", async (_req, res) => {
    try {
      const dirs = await readdir(sessionsDir, { withFileTypes: true });
      const sessions: SessionListItem[] = [];
      for (const dir of dirs) {
        if (!dir.isDirectory()) continue;
        const roleMd = await safeRead(path.join(sessionsDir, dir.name, "role.md"));
        const scores = await readJson(path.join(sessionsDir, dir.name, "scores.json"));
        sessions.push({
          id: dir.name,
          roleName: scores?.roleName || extractRoleName(roleMd),
          hasScores: !!scores?.results?.length,
          scoredAt: scores?.scoredAt || null,
        });
      }
      sessions.sort((a, b) => b.id.localeCompare(a.id));
      res.json(sessions);
    } catch {
      res.json([]);
    }
  });

  // Create session
  router.post("/", async (req, res) => {
    const { jobId, stageId, maxCandidates } = req.body;
    if (!jobId) return res.status(400).json({ error: "jobId is required" });

    const sessionId = new Date()
      .toISOString()
      .replace(/[-T:.]/g, "")
      .slice(0, 14)
      .replace(/(\d{8})(\d{6})/, "$1-$2");

    buildSession(sessionId, jobId, kulaApiKey, sessionsDir, stageId, maxCandidates ?? 50).catch(() => {});
    res.json({ sessionId });
  });

  // Session progress
  router.get("/:sessionId/status", async (req, res) => {
    const { sessionId } = req.params;
    const progress = getProgress(sessionId);
    if (progress) return res.json(progress);

    try {
      const raw = await readFile(path.join(sessionsDir, sessionId, "status.json"), "utf-8");
      return res.json(JSON.parse(raw) as SessionProgress);
    } catch {
      return res.json({ status: "building", jobName: "", total: 0, done: 0 });
    }
  });

  // Get filters
  router.get("/:sessionId/filters", async (req, res) => {
    const filtersPath = path.join(sessionsDir, req.params.sessionId, "filters.txt");
    res.json({ filters: await safeRead(filtersPath) });
  });

  // Save filters
  router.put("/:sessionId/filters", async (req, res) => {
    const { filters } = req.body;
    if (typeof filters !== "string") return res.status(400).json({ error: "filters must be a string" });
    const filtersPath = path.join(sessionsDir, req.params.sessionId, "filters.txt");
    await writeFile(filtersPath, filters, "utf-8");
    res.json({ success: true });
  });

  return router;
}

async function safeRead(filePath: string): Promise<string> {
  try { return await readFile(filePath, "utf-8"); } catch { return ""; }
}

async function readJson(filePath: string) {
  try { return JSON.parse(await readFile(filePath, "utf-8")); } catch { return null; }
}

function extractRoleName(md: string): string {
  const match = md.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : "Unknown Role";
}
