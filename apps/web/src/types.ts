export interface RepoRef {
  owner: string;
  repo: string;
  branch: string;
}

export interface TreeEntry {
  path: string;
  type: "blob" | "tree";
  size?: number;
  sha: string;
}

export type Lang =
  | "typescript"
  | "javascript"
  | "python"
  | "go"
  | "rust"
  | "java"
  | "kotlin"
  | "swift"
  | "cpp"
  | "csharp"
  | "unknown";

export interface Symbol {
  name: string;
  kind: "function" | "class" | "method" | "interface" | "struct" | "component";
  line: number;
}

export interface ParsedFile {
  path: string;
  lang: Lang;
  symbols: Symbol[];
  imports: string[]; // raw import specifiers, unresolved
  loc: number;
}

export interface FileNode {
  path: string;
  content: string | null;
  parsed: ParsedFile | null;
  loading: boolean;
  error: string | null;
}

export interface GraphEdge {
  from: string; // file path
  to: string; // resolved file path
  specifier: string;
}

export interface RepoState {
  ref: RepoRef;
  tree: TreeEntry[];
  files: Record<string, FileNode>;
  edges: GraphEdge[];
  status: "idle" | "loading-tree" | "parsing" | "ready" | "error";
  error: string | null;
  progress: { done: number; total: number };
}
