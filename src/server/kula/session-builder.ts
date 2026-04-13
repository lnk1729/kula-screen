import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { KulaClient } from "./client.js";
import { parseResume } from "../parser/file-parser.js";
import type { SessionProgress, KulaApplication, KulaJob } from "../../shared/types.js";

const MAX_CONCURRENT = 10;

const progressStore = new Map<string, SessionProgress>();

export function getProgress(sessionId: string): SessionProgress | null {
  return progressStore.get(sessionId) ?? null;
}

export async function buildSession(
  sessionId: string,
  jobId: string,
  apiKey: string,
  sessionsDir: string,
  stageId?: string,
  maxCandidates?: number
): Promise<void> {
  const client = new KulaClient(apiKey);
  const sessionDir = join(sessionsDir, sessionId);
  const resumesDir = join(sessionDir, "resumes");
  const tmpDir = join(sessionDir, "tmp");

  const setProgress = (patch: Partial<SessionProgress>) => {
    const current = progressStore.get(sessionId) ?? {
      status: "building" as const,
      jobName: "",
      total: 0,
      done: 0,
    };
    const next = { ...current, ...patch };
    progressStore.set(sessionId, next);
    writeFile(join(sessionDir, "status.json"), JSON.stringify(next, null, 2)).catch(() => {});
  };

  try {
    await mkdir(resumesDir, { recursive: true });
    await mkdir(tmpDir, { recursive: true });

    const job = await client.getJob(jobId);
    setProgress({ jobName: job.name, status: "building" });
    await writeFile(join(sessionDir, "role.md"), buildRoleMd(job));

    const applications = await client.getAllApplications(jobId, {
      stageId,
      maxCount: maxCandidates,
      daysBack: 10,
    });
    setProgress({ total: applications.length, done: 0 });

    for (let i = 0; i < applications.length; i += MAX_CONCURRENT) {
      const batch = applications.slice(i, i + MAX_CONCURRENT);
      await Promise.all(
        batch.map((app) =>
          processApplication(client, app, resumesDir, tmpDir, sessionId, setProgress)
        )
      );
    }

    setProgress({ status: "ready" });
  } catch (err) {
    setProgress({ status: "error", error: String(err) });
  }
}

async function processApplication(
  client: KulaClient,
  app: KulaApplication,
  resumesDir: string,
  tmpDir: string,
  sessionId: string,
  setProgress: (patch: Partial<SessionProgress>) => void
): Promise<void> {
  try {
    const full = await client.getApplication(app.id);
    const c = full.candidate;
    const name = `${c.first_name} ${c.last_name}`.trim() || `Candidate_${app.id}`;
    const safeName = name.replace(/[^a-zA-Z0-9 _-]/g, "").trim().replace(/\s+/g, "_");

    let resumeText = "";
    if (full.resume?.url) {
      try {
        const { buffer, fileName } = await client.downloadResume(full.resume.url);
        const ext = fileName.match(/\.(pdf|docx)$/i)?.[1] ?? "pdf";
        const tmpPath = join(tmpDir, `${safeName}.${ext}`);
        await writeFile(tmpPath, buffer);
        resumeText = await parseResume(tmpPath);
      } catch {
        // Resume unavailable or unparseable
      }
    }

    const txt = buildResumeTxt(c, full.form ?? [], resumeText, app.id);
    await writeFile(join(resumesDir, `${safeName}.txt`), txt);
  } catch {
    // Don't fail the whole session for one bad application
  } finally {
    const current = progressStore.get(sessionId);
    if (current) setProgress({ done: current.done + 1 });
  }
}

function htmlToText(html: string): string {
  return html
    .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, "\n## $1\n")
    .replace(/<li[^>]*><p[^>]*>(.*?)<\/p><\/li>/gi, "- $1\n")
    .replace(/<li[^>]*>(.*?)<\/li>/gi, "- $1\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<p[^>]*>\s*<\/p>/gi, "\n")
    .replace(/<p[^>]*>(.*?)<\/p>/gi, "$1\n")
    .replace(/<\/?(?:ul|ol|div)[^>]*>/gi, "\n")
    .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, "$2 ($1)")
    .replace(/<(?:strong|b)>(.*?)<\/(?:strong|b)>/gi, "**$1**")
    .replace(/<(?:em|i)>(.*?)<\/(?:em|i)>/gi, "*$1*")
    .replace(/<span[^>]*>(.*?)<\/span>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildRoleMd(job: KulaJob): string {
  const dept = job.department?.name ?? "Not specified";
  const office = job.offices?.[0]?.name ?? "Not specified";

  let md = `# ${job.name}\n\n## Department\n${dept}\n\n## Location\n${office}\n\n## Job ID\n${job.id}\n`;

  if (job.compensation?.base_salary) {
    const s = job.compensation.base_salary;
    md += `\n## Compensation\n${s.currency_symbol}${s.min_amount} – ${s.currency_symbol}${s.max_amount} ${s.currency} (${s.interval})\n`;
  }

  if (job.employment_type) {
    md += `\n## Employment Type\n${job.employment_type.replace(/_/g, " ")}\n`;
  }

  if (job.description) {
    md += `\n## Job Description\n${htmlToText(job.description)}\n`;
  }

  return md;
}

function buildResumeTxt(
  candidate: KulaApplication["candidate"],
  form: Array<{ label: string; value: string }>,
  resumeText: string,
  appId: number
): string {
  const formSection = form.length
    ? form.map((a) => `${a.label}: ${a.value}`).join("\n")
    : "None";

  return `Name: ${candidate.first_name} ${candidate.last_name}
Email: ${candidate.email ?? "N/A"}
Phone: ${candidate.phone ?? "N/A"}
Application ID: ${appId}

FORM ANSWERS
${formSection}

${resumeText ? `RESUME\n${resumeText}` : "RESUME\n(Not available)"}
`;
}
