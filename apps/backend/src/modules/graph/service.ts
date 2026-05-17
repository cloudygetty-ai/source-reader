import { Graph } from 'graphology';
import forceAtlas2 from 'graphology-layout-forceatlas2';
import circular from 'graphology-layout/circular';

export interface GraphLayout {
  nodes: Array<{
    id: string;
    label: string;
    x: number;
    y: number;
    size: number;
  }>;
  edges: Array<{
    source: string;
    target: string;
  }>;
}

export function computeLayout(
  dependencyGraph: Map<string, Set<string>>,
  algorithm: 'force' | 'circular' = 'force'
): GraphLayout {
  const graph = new Graph({ type: 'directed' });

  // Add nodes
  const allNodes = new Set([
    ...dependencyGraph.keys(),
    ...Array.from(dependencyGraph.values()).flatMap(s => Array.from(s)),
  ]);

  allNodes.forEach(node => {
    const deps = dependencyGraph.get(node);
    const size = deps ? deps.size + 1 : 1;
    
    graph.addNode(node, {
      label: node.split('/').pop() || node,
      size,
    });
  });

  // Add edges
  dependencyGraph.forEach((targets, source) => {
    targets.forEach(target => {
      if (graph.hasNode(target)) {
        graph.addEdge(source, target);
      }
    });
  });

  // Compute layout
  const positions = algorithm === 'force'
    ? forceAtlas2(graph, {
        iterations: 100,
        settings: {
          barnesHutOptimize: true,
          strongGravityMode: true,
          gravity: 0.05,
          scalingRatio: 10,
        },
      })
    : circular(graph);

  // Extract layout data
  const nodes = graph.nodes().map(id => {
    const attrs = graph.getNodeAttributes(id);
    const pos = positions[id] || { x: 0, y: 0 };
    
    return {
      id,
      label: attrs.label,
      x: pos.x,
      y: pos.y,
      size: attrs.size * 3,
    };
  });

  const edges = graph.edges().map(edge => ({
    source: graph.source(edge),
    target: graph.target(edge),
  }));

  return { nodes, edges };
}

export function findCriticalPath(
  dependencyGraph: Map<string, Set<string>>,
  targetFile: string
): string[] {
  const visited = new Set<string>();
  const path: string[] = [];

  function dfs(node: string): boolean {
    if (visited.has(node)) return false;
    if (node === targetFile) {
      path.push(node);
      return true;
    }

    visited.add(node);
    const deps = dependencyGraph.get(node);
    
    if (deps) {
      for (const dep of deps) {
        if (dfs(dep)) {
          path.push(node);
          return true;
        }
      }
    }

    return false;
  }

  dependencyGraph.forEach((_, node) => {
    if (dfs(node)) return;
  });

  return path.reverse();
}
