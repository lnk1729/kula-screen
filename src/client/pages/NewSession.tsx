import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { api } from "../api.js";

export function NewSession() {
  const navigate = useNavigate();
  const [jobId, setJobId] = useState("");
  const [stageId, setStageId] = useState("");
  const [maxCandidates, setMaxCandidates] = useState(50);

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.fetchJobs,
  });

  const { data: stages, isLoading: stagesLoading } = useQuery({
    queryKey: ["stages", jobId],
    queryFn: () => api.fetchStages(jobId),
    enabled: !!jobId,
  });

  const create = useMutation({
    mutationFn: () => api.createSession({ jobId, stageId: stageId || undefined, maxCandidates }),
    onSuccess: (data) => navigate(`/sessions/${data.sessionId}/creating`),
  });

  return (
    <>
      <hgroup>
        <h1>New Screening Session</h1>
        <p>Pick a job and stage — resumes will be fetched and parsed automatically.</p>
      </hgroup>

      <article>
        <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
          <label htmlFor="jobId">Job</label>
          {jobsLoading ? (
            <select disabled><option>Loading jobs...</option></select>
          ) : (
            <select id="jobId" value={jobId} onChange={(e) => { setJobId(e.target.value); setStageId(""); }} required>
              <option value="" disabled>Select a job...</option>
              {jobs?.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name}
                  {j.department ? ` — ${j.department.name}` : ""}
                  {j.offices?.[0] ? ` · ${j.offices[0].name}` : ""}
                </option>
              ))}
            </select>
          )}

          {jobId && (
            <>
              <label htmlFor="stageId">Stage</label>
              {stagesLoading ? (
                <select disabled><option>Loading stages...</option></select>
              ) : (
                <select id="stageId" value={stageId} onChange={(e) => setStageId(e.target.value)}>
                  <option value="">All stages</option>
                  {stages?.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.milestone_name})</option>
                  ))}
                </select>
              )}

              <label htmlFor="maxCandidates">Max candidates</label>
              <input
                type="number"
                id="maxCandidates"
                value={maxCandidates}
                onChange={(e) => setMaxCandidates(Number(e.target.value))}
                min={1}
                max={500}
              />
            </>
          )}

          <button type="submit" disabled={!jobId || create.isPending} aria-busy={create.isPending || undefined}>
            {create.isPending ? "Creating..." : "Create Session"}
          </button>

          {create.isError && <p style={{ color: "var(--score-low)" }}>{String(create.error)}</p>}
        </form>
      </article>
    </>
  );
}
