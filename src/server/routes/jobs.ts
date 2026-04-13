import { Router } from "express";
import { KulaClient } from "../kula/client.js";

export function jobRoutes(kulaClient: KulaClient) {
  const router = Router();

  router.get("/", async (_req, res) => {
    try {
      const jobs = await kulaClient.getAllJobs();
      const open = jobs.filter((j) => j.status === "published" || j.status === "open");
      res.json(open);
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  router.get("/:jobId/stages", async (req, res) => {
    try {
      const stages = await kulaClient.getJobStages(req.params.jobId);
      res.json(stages);
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  return router;
}
