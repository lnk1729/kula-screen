import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "../api.js";

export function Dashboard() {
  const { data: sessions, isLoading } = useQuery({ queryKey: ["sessions"], queryFn: api.fetchSessions });

  return (
    <>
      <hgroup>
        <h1>Kula Assistant</h1>
        <p>Resume screening powered by Claude Code</p>
      </hgroup>

      <div style={{ marginBottom: "1.5rem" }}>
        <Link to="/new" role="button">+ New Kula Session</Link>
      </div>

      {isLoading && <p aria-busy="true">Loading sessions...</p>}

      {sessions && sessions.length > 0 ? (
        <table>
          <thead>
            <tr><th>Session</th><th>Role</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id}>
                <td><code>{s.id}</code></td>
                <td><strong>{s.roleName}</strong></td>
                <td><span className={`status-badge ${s.hasScores ? "status-scored" : "status-pending"}`}>{s.hasScores ? "Scored" : "Pending"}</span></td>
                <td>
                  <Link to={s.hasScores ? `/results/${s.id}` : `/sessions/${s.id}/creating`}>
                    {s.hasScores ? "View Results" : "View Progress"}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        !isLoading && <p>No sessions yet. <Link to="/new">Create one from Kula</Link>.</p>
      )}
    </>
  );
}
