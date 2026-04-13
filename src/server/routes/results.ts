import { Router } from "express";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { KulaClient } from "../kula/client.js";
import type { ScoresResponse } from "../../shared/types.js";

export function resultRoutes(sessionsDir: string, kulaClient: KulaClient) {
  const router = Router();

  // Get results for a session
  router.get("/:sessionId", async (req, res) => {
    const { sessionId } = req.params;
    const roleMd = await safeRead(path.join(sessionsDir, sessionId, "role.md"));
    const scores = await readJson(path.join(sessionsDir, sessionId, "scores.json"));
    const jobId = extractJobId(roleMd);

    let stages: Array<{ id: number; name: string }> = [];
    if (jobId) {
      try { stages = await kulaClient.getJobStages(jobId); } catch {}
    }

    const response: ScoresResponse = {
      roleName: scores?.roleName || extractRoleName(roleMd),
      results: scores?.results || [],
      scoredAt: scores?.scoredAt || null,
      pending: !scores?.results?.length,
      stages,
    };
    res.json(response);
  });

  // Get single candidate
  router.get("/:sessionId/:candidateId", async (req, res) => {
    const { sessionId, candidateId } = req.params;
    const scores = await readJson(path.join(sessionsDir, sessionId, "scores.json"));
    if (!scores) return res.status(404).json({ error: "No scores found" });

    const result = scores.results.find(
      (r: { candidateId: string }) => r.candidateId === candidateId
    );
    if (!result) return res.status(404).json({ error: "Candidate not found" });
    res.json(result);
  });

  // Advance candidate
  router.post("/:sessionId/advance", async (req, res) => {
    const { applicationId, stageId, candidateName, stageName } = req.body;
    if (!applicationId || !stageId) {
      return res.status(400).json({ error: "applicationId and stageId are required" });
    }
    try {
      await kulaClient.updateApplicationStage(applicationId, stageId);
      res.json({ success: true, message: `Moved ${candidateName || "candidate"} → ${stageName || stageId}` });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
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

function extractJobId(md: string): string | null {
  const match = md.match(/## Job ID\s*\n(\d+)/);
  return match ? match[1] : null;
}
