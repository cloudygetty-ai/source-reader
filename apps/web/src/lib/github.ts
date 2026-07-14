import type { RepoRef, TreeEntry } from "../types";

const API = "https://api.github.com";

export class GitHubError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

/** Parses "owner/repo", "owner/repo@branch", or a full github.com URL. */
export function parseRepoInput(input: string): { owner: string; repo: string; branch?: string } {
  let s = input.trim().replace(/\.git$/, "");
  s = s.replace(/^https?:\/\/(www\.)?github\.com\//, "");
  s = s.replace(/^github\.com\//, "");
  const [pathPart, branchPart] = s.split("@");
  const segments = pathPart.split("/").filter(Boolean);
  if (segments.length < 2) {
    throw new GitHubError("Enter a repo as owner/name, e.g. facebook/react");
  }
  const [owner, repo] = segments;
  const treeIdx = segments.indexOf("tree");
  const branch = branchPart || (treeIdx >= 0 ? segments[treeIdx + 1] : undefined);
  return { owner, repo, branch };
}

async function ghFetch(path: string): Promise<Response> {
  const res = await fetch(`${API}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) {
    if (res.status === 403) {
      throw new GitHubError(
        "GitHub API rate limit hit (60 req/hr unauthenticated). Try again shortly.",
        403
      );
    }
    if (res.status === 404) {
      throw new GitHubError("Repository or branch not found.", 404);
    }
    throw new GitHubError(`GitHub API error (${res.status})`, res.status);
  }
  return res;
}

export async function resolveDefaultBranch(owner: string, repo: string): Promise<string> {
  const res = await ghFetch(`/repos/${owner}/${repo}`);
  const data = await res.json();
  return data.default_branch as string;
}

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".turbo",
  "vendor",
  "target",
  ".venv",
  "__pycache__",
]);

export async function fetchTree(ref: RepoRef): Promise<TreeEntry[]> {
  const res = await ghFetch(
    `/repos/${ref.owner}/${ref.repo}/git/trees/${encodeURIComponent(ref.branch)}?recursive=1`
  );
  const data = await res.json();
  if (data.truncated) {
    console.warn("GitHub tree response truncated — large repo, showing partial results.");
  }
  const entries: TreeEntry[] = (data.tree || [])
    .filter((e: any) => e.type === "blob")
    .filter((e: any) => !e.path.split("/").some((seg: string) => IGNORED_DIRS.has(seg)))
    .map((e: any) => ({ path: e.path, type: e.type, size: e.size, sha: e.sha }));
  return entries;
}

const MAX_FILE_BYTES = 300_000;

export async function fetchFileContent(ref: RepoRef, path: string, sizeHint?: number): Promise<string> {
  if (sizeHint && sizeHint > MAX_FILE_BYTES) {
    throw new GitHubError(`File too large to parse in-browser (${Math.round(sizeHint / 1024)} KB)`);
  }
  const url = `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${ref.branch}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new GitHubError(`Could not fetch ${path} (${res.status})`, res.status);
  }
  return res.text();
}
