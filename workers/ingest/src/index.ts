import { Worker, Job } from 'bullmq';
import { connection, IngestJobData, enqueueEmbedding } from '../core/queue';
import { cloneRepository, scanDirectory, cleanup } from '../modules/github';
import { parseUniversal, detectLanguageFromExtension } from '../core/parser/treesitter';
import { createFile, prisma } from '../core/storage';
import { updateGraphIncremental } from '../core/analyzer/incremental';
import * as fs from 'fs/promises';

const worker = new Worker<IngestJobData>(
  'ingest',
  async (job: Job<IngestJobData>) => {
    const { repositoryId, url, userId } = job.data;

    await job.updateProgress(0);
    console.log(`[Ingest] Processing repo ${repositoryId} from ${url}`);

    // Clone repository
    const repoPath = await cloneRepository(url, userId);
    await job.updateProgress(10);

    // Scan files
    const filePaths = await scanDirectory(repoPath);
    console.log(`[Ingest] Found ${filePaths.length} files`);
    await job.updateProgress(20);

    // Process files
    const totalFiles = filePaths.length;
    const processedFiles: string[] = [];
    const changedFiles: Array<{ path: string; content: string; imports: string[] }> = [];

    for (let i = 0; i < filePaths.length; i++) {
      const filePath = filePaths[i];
      const progress = 20 + Math.floor((i / totalFiles) * 60);

      try {
        const content = await fs.readFile(filePath, 'utf-8');
        const language = detectLanguageFromExtension(filePath);
        const relativePath = filePath.replace(repoPath, '');

        // Parse with tree-sitter
        const parsed = parseUniversal(content, language);
        const symbols = parsed?.symbols || [];
        const imports = parsed?.imports || [];

        // Store file
        const file = await createFile({
          repositoryId,
          path: relativePath,
          language,
          content,
          astJson: parsed,
        });

        // Store symbols
        if (symbols.length > 0) {
          await prisma.symbol.createMany({
            data: symbols.map(s => ({
              fileId: file.id,
              name: s.name,
              type: s.type,
              startLine: s.startLine,
              endLine: s.endLine,
              signature: s.signature,
            })),
          });
        }

        // Track for graph update
        changedFiles.push({
          path: relativePath,
          content,
          imports,
        });

        // Enqueue embedding generation
        await enqueueEmbedding({
          fileId: file.id,
          content,
          metadata: {
            path: relativePath,
            language,
            imports,
            exports: parsed?.exports || [],
            functions: symbols.filter(s => s.type === 'function').map(s => s.name),
          },
        });

        processedFiles.push(file.id);
        await job.updateProgress(progress);
      } catch (err) {
        console.error(`[Ingest] Failed to process ${filePath}:`, err);
      }
    }

    // Update dependency graph incrementally
    await job.updateProgress(85);
    await updateGraphIncremental(repositoryId, changedFiles);

    // Cleanup
    await cleanup(repoPath);
    await job.updateProgress(100);

    console.log(`[Ingest] Completed ${repositoryId}: ${processedFiles.length} files`);
    return { filesProcessed: processedFiles.length, fileIds: processedFiles };
  },
  {
    connection,
    concurrency: 2,
    limiter: {
      max: 5,
      duration: 60000, // 5 repos per minute
    },
  }
);

worker.on('completed', (job) => {
  console.log(`[Ingest] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[Ingest] Job ${job?.id} failed:`, err);
});

worker.on('error', (err) => {
  console.error('[Ingest] Worker error:', err);
});

export default worker;
