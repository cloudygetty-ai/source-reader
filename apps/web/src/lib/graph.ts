import type { GraphEdge, ParsedFile } from "../types";

const RESOLVABLE_EXT = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"];

function normalize(path: string): string {
  const parts: string[] = [];
  for (const seg of path.split("/")) {
    if (seg === "." || seg === "") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  return parts.join("/");
}

/** Resolves a relative import specifier ("./foo", "../lib/bar") against the known file set. */
function resolveRelative(fromPath: string, specifier: string, knownPaths: Set<string>): string | null {
  const dir = fromPath.split("/").slice(0, -1).join("/");
  const base = normalize(`${dir}/${specifier}`);
  for (const ext of RESOLVABLE_EXT) {
    const candidate = `${base}${ext}`;
    if (knownPaths.has(candidate)) return candidate;
  }
  return null;
}

export function buildGraph(parsedFiles: ParsedFile[]): GraphEdge[] {
  const knownPaths = new Set(parsedFiles.map((f) => f.path));
  const edges: GraphEdge[] = [];

  for (const file of parsedFiles) {
    for (const specifier of file.imports) {
      if (!specifier.startsWith(".")) continue; // only in-repo relative imports resolve to files
      const resolved = resolveRelative(file.path, specifier, knownPaths);
      if (resolved && resolved !== file.path) {
        edges.push({ from: file.path, to: resolved, specifier });
      }
    }
  }
  return edges;
}

export interface FanStats {
  path: string;
  inbound: number;
  outbound: number;
}

export function computeFanStats(paths: string[], edges: GraphEdge[]): FanStats[] {
  const inbound = new Map<string, number>();
  const outbound = new Map<string, number>();
  for (const e of edges) {
    outbound.set(e.from, (outbound.get(e.from) ?? 0) + 1);
    inbound.set(e.to, (inbound.get(e.to) ?? 0) + 1);
  }
  return paths
    .map((path) => ({ path, inbound: inbound.get(path) ?? 0, outbound: outbound.get(path) ?? 0 }))
    .filter((s) => s.inbound > 0 || s.outbound > 0)
    .sort((a, b) => b.inbound + b.outbound - (a.inbound + a.outbound));
}

/** Detects simple cycles via DFS. Returns each cycle as an ordered path array. */
export function findCycles(paths: string[], edges: GraphEdge[]): string[][] {
  const adj = new Map<string, string[]>();
  for (const p of paths) adj.set(p, []);
  for (const e of edges) adj.get(e.from)?.push(e.to);

  const cycles: string[][] = [];
  const visited = new Set<string>();
  const stack: string[] = [];
  const onStack = new Set<string>();

  function dfs(node: string) {
    visited.add(node);
    stack.push(node);
    onStack.add(node);
    for (const next of adj.get(node) ?? []) {
      if (onStack.has(next)) {
        const cycleStart = stack.indexOf(next);
        cycles.push(stack.slice(cycleStart).concat(next));
      } else if (!visited.has(next)) {
        dfs(next);
      }
    }
    stack.pop();
    onStack.delete(node);
  }

  for (const p of paths) {
    if (!visited.has(p)) dfs(p);
    if (cycles.length > 20) break; // cap — this is a demo tool, not a build system
  }
  return cycles;
}
