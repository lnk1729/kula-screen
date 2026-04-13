// ── Kula API shapes ──────────────────────────────────────────────────────────

export interface KulaJob {
  id: number;
  name: string;
  status: string;
  department?: { id: number; name: string };
  offices?: Array<{ id: number; name: string }>;
  description?: string;
  employment_type?: string;
  compensation?: {
    base_salary?: {
      currency: string;
      currency_symbol: string;
      interval: string;
      min_amount: string;
      max_amount: string;
    };
  };
}

export interface KulaStage {
  id: number;
  name: string;
  position: number;
  milestone_name: string;
}

export interface KulaApplication {
  id: number;
  job_id: number;
  status: string;
  created_at: string;
  stage?: { id: number; name: string };
  candidate: {
    id: number;
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
  };
  resume?: {
    url: string;
    file_name: string;
    content_type: string;
  };
  form?: Array<{ id: number; label: string; type: string; value: string }>;
}

// ── Session ──────────────────────────────────────────────────────────────────

export interface SessionProgress {
  status: "building" | "ready" | "error";
  jobName: string;
  total: number;
  done: number;
  error?: string;
}

export interface SessionListItem {
  id: string;
  roleName: string;
  hasScores: boolean;
  scoredAt: string | null;
}

// ── Scoring ──────────────────────────────────────────────────────────────────

export interface CriterionScore {
  criterionId: string;
  label: string;
  score: number;
  reasoning: string;
  evidence: string[];
}

export interface CandidateResult {
  candidateId: string;
  candidateName: string;
  applicationId?: string;
  totalScore: number;
  recommendation: "strong_yes" | "yes" | "maybe" | "no";
  summary: string;
  criterionScores: CriterionScore[];
  scoredAt: string;
}

export interface ScoresResponse {
  roleName: string;
  results: CandidateResult[];
  scoredAt: string | null;
  pending: boolean;
  stages: Array<{ id: number; name: string }>;
}

// ── API request/response ─────────────────────────────────────────────────────

export interface SessionCreateRequest {
  jobId: string;
  stageId?: string;
  maxCandidates?: number;
}

export interface SessionCreateResponse {
  sessionId: string;
}

export interface AdvanceRequest {
  applicationId: string;
  stageId: string;
  candidateName?: string;
  stageName?: string;
}

export interface UploadResponse {
  success: boolean;
  count: number;
  files: string[];
}
