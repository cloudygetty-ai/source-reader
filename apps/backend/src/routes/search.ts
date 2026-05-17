import { Router } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { embed } from '../services/embedder.js';

const router = Router();
const prisma = new PrismaClient();

const SearchSchema = z.object({
  query: z.string(),
  repositoryId: z.string(),
  limit: z.number().default(10),
});

router.post('/', async (req, res) => {
  try {
    const { query, repositoryId, limit } = SearchSchema.parse(req.body);

    // Generate embedding for query
    const queryEmbedding = await embed(query);

    // Vector similarity search
    const results = await prisma.$queryRaw<any[]>`
      SELECT 
        id,
        path,
        language,
        content,
        1 - (embedding <=> ${`[${queryEmbedding.join(',')}]`}::vector) AS similarity
      FROM "File"
      WHERE "repositoryId" = ${repositoryId}
      ORDER BY embedding <=> ${`[${queryEmbedding.join(',')}]`}::vector
      LIMIT ${limit}
    `;

    res.json(results);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search files' });
  }
});

router.post('/text', async (req, res) => {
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
  } catch (error) {
    console.error('Text search error:', error);
    res.status(500).json({ error: 'Failed to search files' });
  }
});

export default router;
