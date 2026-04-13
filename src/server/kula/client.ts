import type { KulaJob, KulaApplication, KulaStage } from "../../shared/types.js";

const BASE_URL = "https://api.kula.ai/v1";

interface PagedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; total_pages: number };
}

export class KulaClient {
  constructor(private apiKey: string) {}

  private async get<T>(path: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { Authorization: `Bearer ${this.apiKey}` },
    });
    if (!res.ok) throw new Error(`Kula API ${res.status}: ${await res.text()}`);
    return res.json() as Promise<T>;
  }

  async getJob(jobId: string | number): Promise<KulaJob> {
    const data = await this.get<{ data: KulaJob }>(`/jobs/${jobId}`);
    return data.data;
  }

  async getAllJobs(): Promise<KulaJob[]> {
    const all: KulaJob[] = [];
    let page = 1;
    while (true) {
      const res = await this.get<PagedResponse<KulaJob>>(`/jobs?page=${page}&per_page=20`);
      all.push(...res.data);
      if (page >= res.meta.total_pages) break;
      page++;
    }
    return all;
  }

  async getJobStages(jobId: string | number): Promise<KulaStage[]> {
    const data = await this.get<{ data: KulaStage[] }>(`/jobs/${jobId}/stages`);
    return data.data;
  }

  async getAllApplications(
    jobId: string | number,
    opts: { stageId?: string | number; maxCount?: number; daysBack?: number } = {}
  ): Promise<KulaApplication[]> {
    const all: KulaApplication[] = [];
    let page = 1;
    const max = opts.maxCount ?? Infinity;
    const stageParam = opts.stageId ? `&stage_ids[]=${opts.stageId}` : "";
    const cutoff = opts.daysBack
      ? new Date(Date.now() - opts.daysBack * 86_400_000)
      : null;

    outer: while (all.length < max) {
      const res = await this.get<PagedResponse<KulaApplication>>(
        `/applications?job_id=${jobId}&page=${page}&per_page=20${stageParam}`
      );
      for (const app of res.data) {
        if (cutoff && new Date(app.created_at) < cutoff) break outer;
        all.push(app);
        if (all.length >= max) break outer;
      }
      if (res.data.length < 20 || page >= res.meta.total_pages) break;
      page++;
    }
    return all;
  }

  async getApplication(appId: string | number): Promise<KulaApplication> {
    const data = await this.get<{ data: KulaApplication }>(`/applications/${appId}`);
    return data.data;
  }

  async updateApplicationStage(applicationId: string | number, stageId: string | number): Promise<void> {
    const res = await fetch(`${BASE_URL}/applications/${applicationId}/update-stage`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ stage_id: stageId }),
    });
    if (!res.ok) throw new Error(`Stage update failed: ${res.status} ${await res.text()}`);
  }

  async downloadResume(url: string): Promise<{ buffer: Buffer; fileName: string }> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Resume download failed: ${res.status}`);
    const disposition = res.headers.get("content-disposition") ?? "";
    const match = disposition.match(/filename="([^"]+)"/);
    const fileName = match?.[1] ?? new URL(url).pathname.split("/").pop() ?? "resume.pdf";
    return { buffer: Buffer.from(await res.arrayBuffer()), fileName };
  }
}
