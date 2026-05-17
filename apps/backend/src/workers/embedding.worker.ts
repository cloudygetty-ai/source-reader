import { Worker, Job } from 'bullmq';
import { connection, EmbeddingJobData } from '../core/queue';
import { embed, prepareCodeForEmbedding } from '../core/vector';
import { updateFileEmbedding } from '../core/storage';

const worker = new Worker<EmbeddingJobData>(
  'embedding',
  async (job: Job<EmbeddingJobData>) => {
    const { fileId, content, metadata } = job.data;

    await job.updateProgress(0);
    console.log(`[Embedding] Processing file ${fileId}`);

    // Prepare content
    const embeddingText = prepareCodeForEmbedding(content, metadata);
    await job.updateProgress(30);

    // Generate embedding
    const embedding = await embed(embeddingText);
    await job.updateProgress(70);

    // Store embedding
    await updateFileEmbedding(fileId, embedding);
    await job.updateProgress(100);

    console.log(`[Embedding] Completed ${fileId}`);
    return { fileId, embeddingDimension: embedding.length };
  },
  {
    connection,
    concurrency: 10,
    limiter: {
      max: 500,
      duration: 60000, // 500 embeddings per minute (OpenAI rate limit)
    },
  }
);

worker.on('completed', (job) => {
  console.log(`[Embedding] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[Embedding] Job ${job?.id} failed:`, err);
});

worker.on('error', (err) => {
  console.error('[Embedding] Worker error:', err);
});

export default worker;
