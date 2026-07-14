import type { RepoState } from "../types";
import { detectLang, isParseable } from "../lib/language";

const LANG_COLOR: Record<string, string> = {
  typescript: "#3178c6",
  javascript: "#f0db4f",
  python: "#4b8bbe",
  go: "#59d8cf",
  rust: "#dea584",
  java: "#e76f00",
  kotlin: "#a97bff",
  swift: "#ff8f5e",
  cpp: "#ff6b6b",
  csharp: "#8a67ff",
};

interface Props {
  state: RepoState;
  activePath: string | null;
  onSelect: (path: string) => void;
}

export function FileTree({ state, activePath, onSelect }: Props) {
  const files = state.tree.filter((e) => e.type === "blob").slice(0, 2000);

  return (
    <div className="pane tree">
      <div className="pane-header">Files ({files.length})</div>
      <div className="tree-list">
        {files.map((f) => {
          const lang = detectLang(f.path);
          const parseable = isParseable(f.path);
          return (
            <div
              key={f.path}
              className={`tree-row${activePath === f.path ? " active" : ""}`}
              onClick={() => onSelect(f.path)}
              title={f.path}
              style={{ opacity: parseable ? 1 : 0.5 }}
            >
              <span
                className="lang-dot"
                style={{ background: LANG_COLOR[lang] ?? "#545e69" }}
              />
              {f.path}
            </div>
          );
        })}
      </div>
    </div>
  );
}
