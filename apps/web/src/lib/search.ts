import type { FileNode } from "../types";

export interface SearchHit {
  path: string;
  kind: "symbol" | "text";
  label: string;
  line: number;
  preview: string;
}

export function search(files: Record<string, FileNode>, query: string, limit = 60): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];

  for (const node of Object.values(files)) {
    if (!node.parsed) continue;

    for (const sym of node.parsed.symbols) {
      if (sym.name.toLowerCase().includes(q)) {
        hits.push({
          path: node.path,
          kind: "symbol",
          label: `${sym.kind} ${sym.name}`,
          line: sym.line,
          preview: sym.name,
        });
      }
    }

    if (node.content && node.path.toLowerCase().includes(q) === false) {
      const lines = node.content.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(q)) {
          hits.push({
            path: node.path,
            kind: "text",
            label: node.path,
            line: i + 1,
            preview: lines[i].trim().slice(0, 120),
          });
          if (hits.length > limit) return hits.slice(0, limit);
          break; // one hit per file for text matches keeps results scannable
        }
      }
    }
  }

  return hits.slice(0, limit);
}
