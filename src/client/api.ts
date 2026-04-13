import type {
  KulaJob,
  KulaStage,
  SessionListItem,
  SessionCreateRequest,
  SessionCreateResponse,
  SessionProgress,
  ScoresResponse,
  CandidateResult,
  AdvanceRequest,
  UploadResponse,
} from "../shared/types.js";

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `${res.status} ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  fetchJobs: () => json<KulaJob[]>("/api/jobs"),

  fetchStages: (jobId: string) => json<KulaStage[]>(`/api/jobs/${jobId}/stages`),

  fetchSessions: () => json<SessionListItem[]>("/api/sessions"),

  createSession: (req: SessionCreateRequest) =>
    json<SessionCreateResponse>("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    }),

  fetchStatus: (sessionId: string) =>
    json<SessionProgress>(`/api/sessions/${sessionId}/status`),

  fetchFilters: (sessionId: string) =>
    json<{ filters: string }>(`/api/sessions/${sessionId}/filters`),

  saveFilters: (sessionId: string, filters: string) =>
    json<{ success: boolean }>(`/api/sessions/${sessionId}/filters`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filters }),
    }),

  fetchResults: (sessionId: string) =>
    json<ScoresResponse>(`/api/results/${sessionId}`),

  fetchCandidate: (sessionId: string, candidateId: string) =>
    json<CandidateResult>(`/api/results/${sessionId}/${candidateId}`),

  advance: (sessionId: string, req: AdvanceRequest) =>
    json<{ success: boolean; message: string }>(`/api/results/${sessionId}/advance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    }),

  uploadResumes: async (sessionId: string, files: File[]): Promise<UploadResponse> => {
    const formData = new FormData();
    files.forEach((f) => formData.append("resumes", f));
    return json<UploadResponse>(`/api/upload/${sessionId}`, {
      method: "POST",
      body: formData,
    });
  },
};
