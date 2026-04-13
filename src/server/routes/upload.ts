import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { readFile, readdir, mkdir, stat } from "node:fs/promises";

export function uploadRoutes(sessionsDir: string) {
  const router = Router();

  // Upload info
  router.get("/:sessionId", async (req, res) => {
    const { sessionId } = req.params;
    const sessionPath = path.join(sessionsDir, sessionId);
    try {
      await stat(sessionPath);
    } catch {
      return res.status(404).json({ error: "Session not found" });
    }

    const roleMd = await safeRead(path.join(sessionPath, "role.md"));
    const roleName = extractRoleName(roleMd);
    const existingFiles = await listResumes(sessionsDir, sessionId);
    res.json({ sessionId, roleName, existingFiles });
  });

  // Handle file upload
  router.post("/:sessionId", async (req, res) => {
    const { sessionId } = req.params;
    const resumesDir = path.join(sessionsDir, sessionId, "resumes");
    await mkdir(resumesDir, { recursive: true });

    const storage = multer.diskStorage({
      destination: resumesDir,
      filename: (_req, file, cb) => cb(null, file.originalname),
    });
    const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

    upload.array("resumes", 50)(req, res, async (err) => {
      if (err) return res.status(400).json({ error: err.message });
      const files = req.files as Express.Multer.File[];
      const fileNames = files?.map((f) => f.originalname) || [];
      res.json({ success: true, count: fileNames.length, files: fileNames });
    });
  });

  return router;
}

async function safeRead(filePath: string): Promise<string> {
  try { return await readFile(filePath, "utf-8"); } catch { return ""; }
}

function extractRoleName(md: string): string {
  const match = md.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : "Unknown Role";
}

async function listResumes(sessionsDir: string, sessionId: string): Promise<string[]> {
  try {
    const files = await readdir(path.join(sessionsDir, sessionId, "resumes"));
    return files.filter((f) => /\.(pdf|docx|txt)$/i.test(f));
  } catch { return []; }
}
