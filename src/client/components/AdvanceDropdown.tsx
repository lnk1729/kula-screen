import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api.js";
import type { KulaStage } from "../../shared/types.js";

interface Props {
  sessionId: string;
  applicationId: string;
  candidateName: string;
  stages: KulaStage[];
}

export function AdvanceDropdown({ sessionId, applicationId, candidateName, stages }: Props) {
  const [stageId, setStageId] = useState("");
  const [stageName, setStageName] = useState("");

  const advance = useMutation({
    mutationFn: () =>
      api.advance(sessionId, { applicationId, stageId, candidateName, stageName }),
  });

  return (
    <div>
      <form
        style={{ display: "flex", gap: "0.5rem", alignItems: "center", margin: 0 }}
        onSubmit={(e) => { e.preventDefault(); if (stageId) advance.mutate(); }}
      >
        <select
          value={stageId}
          onChange={(e) => {
            setStageId(e.target.value);
            setStageName(e.target.options[e.target.selectedIndex].text);
          }}
          style={{ margin: 0, padding: "0.25rem", minWidth: 140, fontSize: "0.8rem" }}
        >
          <option value="">-- move to --</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!stageId || advance.isPending}
          style={{ margin: 0, padding: "0.25rem 0.5rem", fontSize: "0.8rem", width: "auto" }}
        >
          Go
        </button>
      </form>
      {advance.isSuccess && (
        <small style={{ color: "var(--score-high)" }}>{advance.data.message}</small>
      )}
      {advance.isError && (
        <small style={{ color: "var(--score-low)" }}>Failed: {String(advance.error)}</small>
      )}
    </div>
  );
}
