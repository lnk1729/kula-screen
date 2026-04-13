import { useState } from "react";
import { useParams, Link } from "react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../api.js";

export function SessionCreating() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [filters, setFilters] = useState("");
  const [filtersSaved, setFiltersSaved] = useState(false);

  const { data: progress } = useQuery({
    queryKey: ["session-status", sessionId],
    queryFn: () => api.fetchStatus(sessionId!),
    enabled: !!sessionId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "ready" || status === "error" ? false : 2000;
    },
  });

  // Load existing filters when session is ready
  useQuery({
    queryKey: ["filters", sessionId],
    queryFn: async () => {
      const data = await api.fetchFilters(sessionId!);
      if (data.filters) { setFilters(data.filters); setFiltersSaved(true); }
      return data;
    },
    enabled: !!sessionId && progress?.status === "ready",
  });

  const saveFiltersMutation = useMutation({
    mutationFn: () => api.saveFilters(sessionId!, filters),
    onSuccess: () => setFiltersSaved(true),
  });

  const pct = progress && progress.total > 0
    ? Math.round((progress.done / progress.total) * 100)
    : 0;

  return (
    <>
      <hgroup>
        <h1>Building Session</h1>
        <p>Fetching candidates and parsing resumes from Kula...</p>
      </hgroup>

      <article>
        {progress?.status === "ready" ? (
          <>
            <p><strong>Session ready</strong> — {progress.total} candidates loaded for <em>{progress.jobName}</em></p>
            <div className="progress-bar"><div className="progress-bar-fill" style={{ width: "100%" }} /></div>

            <hr style={{ margin: "1.5rem 0" }} />

            <label htmlFor="filters"><strong>Additional Screening Filters</strong> (optional)</label>
            <p><small>Add any extra criteria for scoring. These will be evaluated alongside the job description.</small></p>
            <textarea
              id="filters"
              rows={4}
              placeholder={"e.g. Must have experience with US customers\nPrefer candidates with notice period under 30 days\nBonus: Gainsight certification"}
              value={filters}
              onChange={(e) => { setFilters(e.target.value); setFiltersSaved(false); }}
            />
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <button
                onClick={() => saveFiltersMutation.mutate()}
                disabled={saveFiltersMutation.isPending}
                style={{ width: "auto" }}
              >
                {saveFiltersMutation.isPending ? "Saving..." : "Save Filters"}
              </button>
              {filtersSaved && <small style={{ color: "var(--score-high)" }}>Saved</small>}
            </div>

            <hr style={{ margin: "1.5rem 0" }} />

            <p>Run this in Claude Code to start scoring:</p>
            <pre><code>/screen-kula {sessionId}</code></pre>
            <Link to="/" role="button">Back to Dashboard</Link>
          </>
        ) : progress?.status === "error" ? (
          <>
            <p style={{ color: "var(--score-low)" }}><strong>Error:</strong> {progress.error}</p>
            <Link to="/new" role="button" className="secondary">Try Again</Link>
          </>
        ) : (
          <>
            <p><strong>{progress?.jobName || "Loading..."}</strong> — {progress?.done ?? 0} / {progress?.total || "?"} candidates</p>
            <div className="progress-bar"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
          </>
        )}
      </article>
    </>
  );
}
