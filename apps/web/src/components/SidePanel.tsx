import { useMemo, useState } from "react";
import type { RepoState } from "../types";
import { search } from "../lib/search";
import { computeFanStats, findCycles } from "../lib/graph";

type Tab = "search" | "graph" | "cycles";

interface Props {
  state: RepoState;
  onSelect: (path: string) => void;
}

export function SidePanel({ state, onSelect }: Props) {
  const [tab, setTab] = useState<Tab>("graph");
  const [query, setQuery] = useState("");

  const parsedFiles = useMemo(
    () => Object.values(state.files).map((f) => f.parsed).filter((p): p is NonNullable<typeof p> => !!p),
    [state.files]
  );

  const totalSymbols = parsedFiles.reduce((sum, f) => sum + f.symbols.length, 0);
  const totalLoc = parsedFiles.reduce((sum, f) => sum + f.loc, 0);

  const fanStats = useMemo(
    () => computeFanStats(parsedFiles.map((f) => f.path), state.edges),
    [parsedFiles, state.edges]
  );

  const cycles = useMemo(
    () => findCycles(parsedFiles.map((f) => f.path), state.edges),
    [parsedFiles, state.edges]
  );

  const hits = useMemo(() => search(state.files, query), [state.files, query]);

  return (
    <div className="pane side">
      <div className="tab-row">
        <button className={`tab-btn${tab === "graph" ? " active" : ""}`} onClick={() => setTab("graph")}>
          Graph
        </button>
        <button className={`tab-btn${tab === "search" ? " active" : ""}`} onClick={() => setTab("search")}>
          Search
        </button>
        <button className={`tab-btn${tab === "cycles" ? " active" : ""}`} onClick={() => setTab("cycles")}>
          Cycles{cycles.length > 0 ? ` (${cycles.length})` : ""}
        </button>
      </div>

      {tab === "graph" && (
        <div className="side-content">
          <div className="stat-grid">
            <div className="stat-box">
              <div className="num">{parsedFiles.length}</div>
              <div className="label">files parsed</div>
            </div>
            <div className="stat-box">
              <div className="num">{totalSymbols}</div>
              <div className="label">symbols</div>
            </div>
            <div className="stat-box">
              <div className="num">{state.edges.length}</div>
              <div className="label">import edges</div>
            </div>
            <div className="stat-box">
              <div className="num">{totalLoc.toLocaleString()}</div>
              <div className="label">lines of code</div>
            </div>
          </div>
          <div className="strip-title" style={{ marginBottom: 8 }}>
            Highest fan-in / fan-out
          </div>
          {fanStats.length === 0 && (
            <div className="empty-state" style={{ padding: 0 }}>
              No in-repo relative imports resolved yet.
            </div>
          )}
          {fanStats.slice(0, 40).map((s) => (
            <div className="fan-row" key={s.path} onClick={() => onSelect(s.path)}>
              <span className="fan-path" title={s.path}>
                {s.path}
              </span>
              <span className="fan-nums">
                <span className="in">↓{s.inbound}</span> <span className="out">↑{s.outbound}</span>
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "search" && (
        <div className="side-content">
          <input
            className="search-input"
            placeholder="symbol name or text…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            spellCheck={false}
          />
          {hits.map((h, i) => (
            <div className="hit-row" key={i} onClick={() => onSelect(h.path)}>
              <div className="hit-path">
                {h.kind === "symbol" && <span className="hit-kind">sym</span>}
                {h.path}:{h.line}
              </div>
              <div className="hit-preview">{h.preview}</div>
            </div>
          ))}
          {query.length >= 2 && hits.length === 0 && (
            <div className="empty-state" style={{ padding: 0 }}>
              No matches in parsed files.
            </div>
          )}
        </div>
      )}

      {tab === "cycles" && (
        <div className="side-content">
          {cycles.length === 0 && (
            <div className="empty-state" style={{ padding: 0 }}>
              No circular imports detected among resolved relative imports.
            </div>
          )}
          {cycles.map((c, i) => (
            <div className="cycle-box" key={i}>
              {c.join("\n→ ")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
