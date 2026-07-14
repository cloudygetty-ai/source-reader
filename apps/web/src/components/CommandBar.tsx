import { FormEvent, useState } from "react";
import type { RepoState } from "../types";

interface Props {
  onSubmit: (input: string) => void;
  state: RepoState | null;
}

export function CommandBar({ onSubmit, state }: Props) {
  const [value, setValue] = useState("facebook/react");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  }

  const busy = state?.status === "loading-tree" || state?.status === "parsing";

  return (
    <div className="command-bar">
      <div className="brand">
        <span className="mark">◈</span>
        <span>SOURCE READER</span>
        <span className="tagline">live code intelligence, in the browser</span>
      </div>
      <form className="repo-form" onSubmit={handleSubmit}>
        <span className="prompt-glyph">git ▸</span>
        <input
          className="repo-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="owner/repo or a github.com URL"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
        <button className="run-btn" type="submit" disabled={busy}>
          {busy ? "SCANNING…" : "ANALYZE"}
        </button>
      </form>
      <div className="status-strip">
        {state?.status === "loading-tree" && "fetching tree…"}
        {state?.status === "parsing" &&
          `parsing ${state.progress.done}/${state.progress.total}`}
        {state?.status === "ready" &&
          `${state.progress.total} files parsed`}
        {state?.status === "error" && <span className="err">{state.error}</span>}
      </div>
    </div>
  );
}
