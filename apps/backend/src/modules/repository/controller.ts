import { Request, Response } from 'express';
import { z } from 'zod';
import { enqueueIngest } from '../../core/queue';
import { createRepository, getRepository } from '../../core/storage';
import { buildGraph, calculateMetrics, DependencyNode } from '../../core/analyzer';

const CloneSchema = z.object({
  url: z.string().url(),
  userId: z.string(),
});

export async function cloneRepository(req: Request, res: Response) {
  try {
    const { url, userId } = CloneSchema.parse(req.body);

    const repoName = url.split('/').pop()?.replace('.git', '') || 'repo';

    // Create repository record
    const repo = await createRepository({
      name: repoName,
      url,
      userId,
    });

    // Enqueue ingestion job
    const job = await enqueueIngest({
      repositoryId: repo.id,
      userId,
      url,
      repoPath: '',
    });

    res.json({
      repositoryId: repo.id,
      jobId: job.id,
      status: 'queued',
    });
  } catch (error: any) {
    console.error('Clone error:', error);
    res.status(500).json({ error: 'Failed to clone repository' });
  }
}

export async function analyzeRepository(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const repo = await getRepository(id);
    if (!repo) {
      return res.status(404).json({ error: 'Repository not found' });
    }

    // Build dependency graph from parsed files
    const nodes: DependencyNode[] = repo.files
      .filter(f => f.astJson)
      .map(f => ({
        path: f.path,
        imports: (f.astJson as any)?.imports || [],
        exports: (f.astJson as any)?.exports || [],
      }));

    const graph = buildGraph(nodes, '/');
    const metrics = calculateMetrics(graph.nodes);

    res.json({
      metrics,
      cycles: graph.cycles,
      graph: Object.fromEntries(
        Array.from(graph.nodes.entries()).map(([k, v]) => [k, Array.from(v)])
      ),
    });
  } catch (error: any) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: 'Failed to analyze repository' });
  }
}

export async function getRepositoryStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const repo = await getRepository(id);
    if (!repo) {
      return res.status(404).json({ error: 'Repository not found' });
    }

    res.json({
      id: repo.id,
      name: repo.name,
      url: repo.url,
      filesCount: repo.files.length,
      createdAt: repo.createdAt,
    });
  } catch (error: any) {
    console.error('Get repo error:', error);
    res.status(500).json({ error: 'Failed to get repository' });
  }
}
