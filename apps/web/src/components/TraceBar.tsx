import type { RepoState } from "../types";

export function TraceBar({ state }: { state: RepoState | null }) {
  if (!state || state.status === "idle" || state.status === "ready") return <div className="trace-bar" />;
  const pct =
    state.status === "loading-tree"
      ? 8
      : state.progress.total > 0
      ? Math.min(96, (state.progress.done / state.progress.total) * 100)
      : 20;
  return (
    <div className="trace-bar">
      <div className="fill" style={{ transform: `scaleX(${pct / 100})` }} />
    </div>
  );
}
