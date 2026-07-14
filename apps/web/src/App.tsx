import { useCallback, useState } from "react";
import type { FileNode, RepoState } from "../src/types";
import { fetchFileContent, fetchTree, parseRepoInput, resolveDefaultBranch, GitHubError } from "./lib/github";
import { isParseable } from "./lib/language";
import { parseFile } from "./lib/parser";
import { buildGraph } from "./lib/graph";
import { CommandBar } from "./components/CommandBar";
import { TraceBar } from "./components/TraceBar";
import { FileTree } from "./components/FileTree";
import { CodeView } from "./components/CodeView";
import { SidePanel } from "./components/SidePanel";

const MAX_PARSE_FILES = 500;
const CONCURRENCY = 6;

export default function App() {
  const [state, setState] = useState<RepoState | null>(null);
  const [activePath, setActivePath] = useState<string | null>(null);

  const runAnalysis = useCallback(async (input: string) => {
    try {
      const parsed = parseRepoInput(input);
      const branch = parsed.branch ?? (await resolveDefaultBranch(parsed.owner, parsed.repo));
      const ref = { owner: parsed.owner, repo: parsed.repo, branch };

      setState({
        ref,
        tree: [],
        files: {},
        edges: [],
        status: "loading-tree",
        error: null,
        progress: { done: 0, total: 0 },
      });
      setActivePath(null);

      const tree = await fetchTree(ref);
      const parseableEntries = tree.filter((e) => isParseable(e.path)).slice(0, MAX_PARSE_FILES);

      const initialFiles: Record<string, FileNode> = {};
      for (const entry of parseableEntries) {
        initialFiles[entry.path] = { path: entry.path, content: null, parsed: null, loading: true, error: null };
      }

      setState((prev) =>
        prev
          ? {
              ...prev,
              tree,
              files: initialFiles,
              status: "parsing",
              progress: { done: 0, total: parseableEntries.length },
            }
          : prev
      );

      let cursor = 0;
      let done = 0;
      const parsedAccum: ReturnType<typeof parseFile>[] = [];

      async function worker() {
        while (cursor < parseableEntries.length) {
          const entry = parseableEntries[cursor++];
          try {
            const content = await fetchFileContent(ref, entry.path, entry.size);
            const parsedFile = parseFile(entry.path, content);
            parsedAccum.push(parsedFile);
            done++;
            setState((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                files: {
                  ...prev.files,
                  [entry.path]: { path: entry.path, content, parsed: parsedFile, loading: false, error: null },
                },
                progress: { done, total: parseableEntries.length },
              };
            });
          } catch (err) {
            done++;
            const message = err instanceof Error ? err.message : "parse failed";
            setState((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                files: {
                  ...prev.files,
                  [entry.path]: { path: entry.path, content: null, parsed: null, loading: false, error: message },
                },
                progress: { done, total: parseableEntries.length },
              };
            });
          }
        }
      }

      await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

      const edges = buildGraph(parsedAccum);
      setState((prev) => (prev ? { ...prev, edges, status: "ready" } : prev));
    } catch (err) {
      const message = err instanceof GitHubError ? err.message : "Something went wrong analyzing this repo.";
      setState((prev) => (prev ? { ...prev, status: "error", error: message } : prev));
    }
  }, []);

  const activeNode = activePath && state ? state.files[activePath] ?? null : null;

  return (
    <div className="app-shell">
      <CommandBar onSubmit={runAnalysis} state={state} />
      <TraceBar state={state} />
      {state ? (
        <div className="body-grid">
          <FileTree state={state} activePath={activePath} onSelect={setActivePath} />
          <CodeView node={activeNode} />
          <SidePanel state={state} onSelect={setActivePath} />
        </div>
      ) : (
        <div className="empty-state" style={{ margin: "auto" }}>
          Enter a public GitHub repo (e.g. <span className="mono">vercel/next.js</span>) above and hit{" "}
          <span className="mono">ANALYZE</span> to parse its symbols, resolve its internal import graph, and
          search across it — all client-side.
        </div>
      )}
    </div>
  );
}
