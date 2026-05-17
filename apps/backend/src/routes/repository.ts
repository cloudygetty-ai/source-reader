import { Router } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { cloneRepository, scanDirectory, cleanup } from '../services/github.js';
import { parseFile, detectLanguage } from '../services/parser.js';
import { buildGraph, calculateMetrics } from '../services/analyzer.js';
import { embed, prepareCodeForEmbedding } from '../services/embedder.js';
import * as fs from 'fs/promises';

const router = Router();
const prisma = new PrismaClient();

const CloneSchema = z.object({
  url: z.string().url(),
  userId: z.string(),
});

router.post('/clone', async (req, res) => {
  try {
    const { url, userId } = CloneSchema.parse(req.body);

    // Clone repository
    const repoPath = await cloneRepository(url, userId);
    const repoName = url.split('/').pop()?.replace('.git', '') || 'repo';

    // Create repository record
    const repo = await prisma.repository.create({
      data: { name: repoName, url, userId },
    });

    // Scan files
    const filePaths = await scanDirectory(repoPath);
    console.log(`Found ${filePaths.length} files`);

    // Process files in batches
    const batchSize = 10;
    for (let i = 0; i < filePaths.length; i += batchSize) {
      const batch = filePaths.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (filePath) => {
          try {
            const content = await fs.readFile(filePath, 'utf-8');
            const language = detectLanguage(filePath);
            const relativePath = filePath.replace(repoPath, '');

            let astJson = null;
            let metadata = { imports: [], exports: [], functions: [] };

            if (['typescript', 'javascript'].includes(language)) {
              const parsed = await parseFile(filePath, content);
              astJson = parsed.ast;
              metadata = {
                imports: parsed.imports,
                exports: parsed.exports,
                functions: parsed.functions,
              };
            }

            // Generate embedding
            const embeddingText = prepareCodeForEmbedding(content, {
              path: relativePath,
              language,
              ...metadata,
            });
            const embedding = await embed(embeddingText);

            // Store in database
            await prisma.file.create({
              data: {
                repositoryId: repo.id,
                path: relativePath,
                language,
                content,
                astJson,
                embedding: `[${embedding.join(',')}]`,
              },
            });
          } catch (err) {
            console.error(`Failed to process ${filePath}:`, err);
          }
        })
      );
    }

    // Cleanup
    await cleanup(repoPath);

    res.json({ repositoryId: repo.id, filesProcessed: filePaths.length });
  } catch (error) {
    console.error('Clone error:', error);
    res.status(500).json({ error: 'Failed to clone repository' });
  }
});

router.get('/:id/analyze', async (req, res) => {
  try {
    const { id } = req.params;

    const files = await prisma.file.findMany({
      where: { repositoryId: id },
      select: { path: true, astJson: true },
    });

    const nodes = files
      .filter(f => f.astJson)
      .map(f => {
        const ast = f.astJson as any;
        return {
          path: f.path,
          imports: extractImports(ast),
          exports: extractExports(ast),
        };
      });

    const graph = buildGraph(nodes, '/');
    const metrics = calculateMetrics(graph.nodes);

    res.json({
      metrics,
      cycles: graph.cycles,
      graph: Object.fromEntries(
        Array.from(graph.nodes.entries()).map(([k, v]) => [k, Array.from(v)])
      ),
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: 'Failed to analyze repository' });
  }
});

function extractImports(ast: any): string[] {
  // Simplified - traverse AST to extract imports
  return [];
}

function extractExports(ast: any): string[] {
  // Simplified - traverse AST to extract exports
  return [];
}

export default router;
