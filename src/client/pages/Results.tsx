import { useParams, Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api.js";
import { ScoreBadge } from "../components/ScoreBadge.js";
import { AdvanceDropdown } from "../components/AdvanceDropdown.js";

export function Results() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ["results", sessionId],
    queryFn: () => api.fetchResults(sessionId!),
    enabled: !!sessionId,
    refetchInterval: (query) => (query.state.data?.pending ? 5000 : false),
  });

  if (isLoading) return <p aria-busy="true">Loading results...</p>;
  if (!data) return <p>No data.</p>;

  const { roleName, results, scoredAt, pending, stages } = data;

  return (
    <>
      <nav aria-label="breadcrumb">
        <ul><li><Link to="/">Home</Link></li><li>{roleName}</li></ul>
      </nav>

      <hgroup>
        <h1>{roleName}</h1>
        <p>
          {pending
            ? "Waiting for scoring — go back to Claude Code to continue"
            : `${results.length} candidate${results.length !== 1 ? "s" : ""} scored${scoredAt ? " on " + new Date(scoredAt).toLocaleDateString() : ""}`}
        </p>
      </hgroup>

      {pending ? (
        <article style={{ textAlign: "center", padding: "2rem" }}>
          <p>Scores not ready yet.</p>
          <p>Return to Claude Code and run <code>/screen-kula {sessionId}</code> to score.</p>
          <small>This page auto-refreshes every 5 seconds.</small>
        </article>
      ) : results.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Candidate</th>
              <th>Score</th>
              <th>Recommendation</th>
              <th>Summary</th>
              {stages.length > 0 && <th>Advance</th>}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={r.candidateId}>
                <td>{i + 1}</td>
                <td><strong>{r.candidateName}</strong></td>
                <td><ScoreBadge score={r.totalScore} /></td>
                <td><span className={`recommendation rec-${r.recommendation}`}>{r.recommendation.replace("_", " ")}</span></td>
                <td><small>{r.summary}</small></td>
                {stages.length > 0 && (
                  <td>
                    {r.applicationId ? (
                      <AdvanceDropdown
                        sessionId={sessionId!}
                        applicationId={r.applicationId}
                        candidateName={r.candidateName}
                        stages={stages}
                      />
                    ) : (
                      <small style={{ color: "#999" }}>No app ID</small>
                    )}
                  </td>
                )}
                <td><Link to={`/results/${sessionId}/${r.candidateId}`}>Details</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No candidates scored yet.</p>
      )}

      <Link to="/" role="button" className="secondary">Back to Home</Link>
    </>
  );
}
