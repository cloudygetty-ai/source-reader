import * as path from 'path';

export interface DependencyNode {
  path: string;
  imports: string[];
  exports: string[];
}

export interface DependencyGraph {
  nodes: Map<string, Set<string>>;
  cycles: string[][];
}

export interface GraphMetrics {
  totalFiles: number;
  totalDependencies: number;
  avgDependencies: number;
  mostConnected: { file: string; count: number };
  circularDependencies: number;
}

export function buildGraph(files: DependencyNode[], baseDir: string): DependencyGraph {
  const graph = new Map<string, Set<string>>();
  const fileSet = new Set(files.map(f => f.path));

  files.forEach(file => {
    graph.set(file.path, new Set());
    file.imports.forEach(imp => {
      const resolved = resolveImport(imp, file.path, baseDir);
      if (resolved && fileSet.has(resolved)) {
        graph.get(file.path)!.add(resolved);
      }
    });
  });

  const cycles = detectCycles(graph);
  return { nodes: graph, cycles };
}

function resolveImport(imp: string, from: string, baseDir: string): string | null {
  if (imp.startsWith('.')) {
    const dir = path.dirname(from);
    let resolved = path.join(dir, imp);
    
    const extensions = ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.js'];
    for (const ext of extensions) {
      const candidate = resolved + ext;
      if (candidate.startsWith(baseDir)) {
        return candidate;
      }
    }
  }
  return null;
}

function detectCycles(graph: Map<string, Set<string>>): string[][] {
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(node: string, path: string[]) {
    if (stack.has(node)) {
      const cycleStart = path.indexOf(node);
      cycles.push(path.slice(cycleStart));
      return;
    }
    if (visited.has(node)) return;

    visited.add(node);
    stack.add(node);

    const neighbors = graph.get(node) || new Set();
    for (const neighbor of neighbors) {
      dfs(neighbor, [...path, neighbor]);
    }

    stack.delete(node);
  }

  for (const node of graph.keys()) {
    dfs(node, [node]);
  }

  return cycles;
}

export function calculateMetrics(graph: Map<string, Set<string>>): GraphMetrics {
  let totalDeps = 0;
  let maxDeps = 0;
  let mostConnectedFile = '';

  graph.forEach((deps, file) => {
    const count = deps.size;
    totalDeps += count;
    if (count > maxDeps) {
      maxDeps = count;
      mostConnectedFile = file;
    }
  });

  const cycles = detectCycles(graph);

  return {
    totalFiles: graph.size,
    totalDependencies: totalDeps,
    avgDependencies: totalDeps / graph.size,
    mostConnected: { file: mostConnectedFile, count: maxDeps },
    circularDependencies: cycles.length,
  };
}
