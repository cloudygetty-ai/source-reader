import crypto from 'crypto';
import { prisma } from '../storage';
import { buildGraph, DependencyNode } from '../analyzer';

export function computeChecksum(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

export async function updateGraphIncremental(
  repositoryId: string,
  changedFiles: Array<{ path: string; content: string; imports: string[] }>
) {
  const changedPaths = new Set(changedFiles.map(f => f.path));

  // Compute checksums
  const fileChecksums = new Map(
    changedFiles.map(f => [f.path, computeChecksum(f.content)])
  );

  // Get existing graph nodes
  const existingNodes = await prisma.graphNode.findMany({
    where: { repositoryId },
  });

  const nodesToUpdate: string[] = [];
  const nodesToDelete: string[] = [];

  // Identify changed nodes
  for (const file of changedFiles) {
    const existing = existingNodes.find(n => n.filePath === file.path);
    
    if (!existing || existing.checksum !== fileChecksums.get(file.path)) {
      nodesToUpdate.push(file.path);
    }
  }

  // Find dependents of changed files
  for (const node of existingNodes) {
    const hasDependencyOnChanged = node.dependencies.some(dep => changedPaths.has(dep));
    if (hasDependencyOnChanged && !changedPaths.has(node.filePath)) {
      nodesToUpdate.push(node.filePath);
    }
  }

  // Rebuild graph for affected nodes
  const allFiles = await prisma.file.findMany({
    where: { repositoryId },
    select: { path: true, astJson: true },
  });

  const dependencyNodes: DependencyNode[] = allFiles
    .filter(f => f.astJson)
    .map(f => ({
      path: f.path,
      imports: (f.astJson as any)?.imports || [],
      exports: (f.astJson as any)?.exports || [],
    }));

  const graph = buildGraph(dependencyNodes, '/');

  // Update graph nodes
  for (const filePath of nodesToUpdate) {
    const file = changedFiles.find(f => f.path === filePath);
    if (!file) continue;

    const dependencies = Array.from(graph.nodes.get(filePath) || []);
    const dependents = Array.from(existingNodes)
      .filter(n => n.dependencies.includes(filePath))
      .map(n => n.filePath);

    await prisma.graphNode.upsert({
      where: {
        repositoryId_filePath: {
          repositoryId,
          filePath,
        },
      },
      create: {
        repositoryId,
        filePath,
        checksum: fileChecksums.get(filePath)!,
        dependencies,
        dependents,
      },
      update: {
        checksum: fileChecksums.get(filePath)!,
        dependencies,
        dependents,
        updatedAt: new Date(),
      },
    });
  }

  return {
    updated: nodesToUpdate.length,
    cycles: graph.cycles,
  };
}

export async function getGraphForRepository(repositoryId: string) {
  const nodes = await prisma.graphNode.findMany({
    where: { repositoryId },
  });

  const graph = new Map<string, Set<string>>();
  
  nodes.forEach(n => {
    graph.set(n.filePath, new Set(n.dependencies));
  });

  return graph;
}
