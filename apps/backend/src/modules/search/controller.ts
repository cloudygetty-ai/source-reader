import { Request, Response } from 'express';
import { z } from 'zod';
import { embed } from '../../core/vector';
import { vectorSearch, prisma } from '../../core/storage';

const SearchSchema = z.object({
  query: z.string(),
  repositoryId: z.string(),
  limit: z.number().default(10),
});

export async function semanticSearch(req: Request, res: Response) {
  try {
    const { query, repositoryId, limit } = SearchSchema.parse(req.body);

    // Generate embedding for query
    const queryEmbedding = await embed(query);
    const embeddingStr = `[${queryEmbedding.join(',')}]`;

    // Vector similarity search
    const results = await vectorSearch(embeddingStr, repositoryId, limit);

    res.json(results);
  } catch (error: any) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search files' });
  }
}

export async function textSearch(req: Request, res: Response) {
  try {
    const { query, repositoryId } = SearchSchema.parse(req.body);

    // Simple text search fallback
    const results = await prisma.file.findMany({
      where: {
        repositoryId,
        OR: [
          { content: { contains: query, mode: 'insensitive' } },
          { path: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        path: true,
        language: true,
        content: true,
      },
      take: 20,
    });

    res.json(results);
  } catch (error: any) {
    console.error('Text search error:', error);
    res.status(500).json({ error: 'Failed to search files' });
  }
}
