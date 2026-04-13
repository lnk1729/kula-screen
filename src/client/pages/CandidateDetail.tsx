import { useParams, Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api.js";
import { ScoreBadge } from "../components/ScoreBadge.js";

export function CandidateDetail() {
  const { sessionId, candidateId } = useParams<{ sessionId: string; candidateId: string }>();
  const { data: result, isLoading, error } = useQuery({
    queryKey: ["candidate", sessionId, candidateId],
    queryFn: () => api.fetchCandidate(sessionId!, candidateId!),
    enabled: !!sessionId && !!candidateId,
  });

  if (isLoading) return <p aria-busy="true">Loading candidate...</p>;
  if (error) return <p style={{ color: "var(--score-low)" }}>Error: {String(error)}</p>;
  if (!result) return <p>Candidate not found.</p>;

  return (
    <>
      <nav aria-label="breadcrumb">
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to={`/results/${sessionId}`}>Results</Link></li>
          <li>{result.candidateName}</li>
        </ul>
      </nav>

      <hgroup>
        <h1>{result.candidateName}</h1>
        <p>
          <ScoreBadge score={result.totalScore} />
          {" "}
          <span className={`recommendation rec-${result.recommendation}`}>
            {result.recommendation.replace("_", " ")}
          </span>
        </p>
      </hgroup>

      <article>
        <p>{result.summary}</p>
      </article>

      <h2>Score Breakdown</h2>
      {result.criterionScores.map((cs) => {
        const pct = (cs.score / 10) * 100;
        const color = cs.score >= 7 ? "var(--score-high)" : cs.score >= 4 ? "var(--score-mid)" : "var(--score-low)";
        return (
          <article key={cs.criterionId}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.5rem" }}>
              <strong>{cs.label || cs.criterionId}</strong>
              <div className="criterion-bar">
                <div className="criterion-bar-fill" style={{ width: `${pct}%`, background: color }} />
              </div>
              <span>{cs.score}/10</span>
            </div>
            <p><small>{cs.reasoning}</small></p>
            {cs.evidence.length > 0 && (
              <ul>
                {cs.evidence.map((e, i) => <li key={i}><small>{e}</small></li>)}
              </ul>
            )}
          </article>
        );
      })}

      <Link to={`/results/${sessionId}`} role="button" className="secondary">Back to Results</Link>
    </>
  );
}
