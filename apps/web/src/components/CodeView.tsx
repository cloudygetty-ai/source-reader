import { useMemo } from "react";
import type { FileNode } from "../types";

interface Props {
  node: FileNode | null;
}

export function CodeView({ node }: Props) {
  const lines = useMemo(() => (node?.content ? node.content.split("\n") : []), [node?.content]);

  if (!node) {
    return (
      <div className="code-pane">
        <div className="empty-state">
          Enter a public GitHub repo above and hit <span className="mono">ANALYZE</span>.
          Then pick a file from the left to view its parsed symbols, or use{" "}
          <span className="mono">Search</span> / <span className="mono">Graph</span> on the right.
        </div>
      </div>
    );
  }

  return (
    <div className="code-pane">
      <div className="code-header">
        <span>{node.path}</span>
        <span className="meta">
          {node.loading
            ? "loading…"
            : node.error
            ? node.error
            : node.parsed
            ? `${node.parsed.lang} · ${node.parsed.loc} loc · ${node.parsed.symbols.length} symbols · ${node.parsed.imports.length} imports`
            : ""}
        </span>
      </div>
      <div className="code-body">
        {lines.length > 0 && (
          <>
            <div className="line-numbers">{lines.map((_, i) => <div key={i}>{i + 1}</div>)}</div>
            <div className="code-content">{node.content}</div>
          </>
        )}
      </div>
      {node.parsed && node.parsed.symbols.length > 0 && (
        <div className="symbol-strip">
          <div className="strip-title">Symbols</div>
          {node.parsed.symbols.map((s, i) => (
            <span className="symbol-chip" key={i}>
              <span className="kind">{s.kind}</span>
              {s.name}
              <span className="kind">:{s.line}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
