import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";

type Status = { ok: boolean; detail: string };
type EngineInfo = { grammar: Status; speech: Status };

/** Temporary build check (T-3). The settings screen (T-23) replaces it. */
export function EngineStatus() {
  const [info, setInfo] = useState<EngineInfo>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    invoke<EngineInfo>("engine_info")
      .then(setInfo)
      .catch((reason) => setError(String(reason)));
  }, []);

  if (error) return <p className="mt-4 text-body-sm text-error">{error}</p>;
  if (!info) return null;

  const rows = [
    ["Grammar engine", info.grammar],
    ["Speech engine", info.speech],
  ] as const;

  return (
    <ul className="mt-4 space-y-2">
      {rows.map(([name, status]) => (
        <li key={name} className="rounded-md border border-outline-variant bg-card p-3">
          <p className={`text-label-lg ${status.ok ? "text-secondary" : "text-error"}`}>
            {name}: {status.ok ? "ready" : "failed"}
          </p>
          <p className="mt-1 break-words font-mono text-mono-sm text-on-surface-variant">
            {status.detail}
          </p>
        </li>
      ))}
    </ul>
  );
}
