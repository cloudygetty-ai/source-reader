import { Request, Response } from 'express';
import { getGraphForRepository } from '../../core/analyzer/incremental';
import { computeLayout, findCriticalPath } from './service';

export async function getRepositoryGraph(req: Request, res: Response) {
  try {
    const { repositoryId } = req.params;
    const { algorithm = 'force' } = req.query;

    const graph = await getGraphForRepository(repositoryId);
    const layout = computeLayout(graph, algorithm as 'force' | 'circular');

    res.json(layout);
  } catch (error: any) {
    console.error('Graph error:', error);
    res.status(500).json({ error: 'Failed to generate graph' });
  }
}

export async function getCriticalPath(req: Request, res: Response) {
  try {
    const { repositoryId } = req.params;
    const { targetFile } = req.query;

    if (!targetFile || typeof targetFile !== 'string') {
      return res.status(400).json({ error: 'targetFile required' });
    }

    const graph = await getGraphForRepository(repositoryId);
    const path = findCriticalPath(graph, targetFile);

    res.json({ path });
  } catch (error: any) {
    console.error('Critical path error:', error);
    res.status(500).json({ error: 'Failed to find critical path' });
  }
}
