export function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 70 ? "score-high" : score >= 40 ? "score-mid" : "score-low";
  return <span className={`score-badge ${cls}`}>{score}</span>;
}
