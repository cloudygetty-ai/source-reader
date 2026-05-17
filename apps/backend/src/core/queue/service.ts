import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';

const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

export enum QueueName {
  INGEST = 'ingest',
  EMBEDDING = 'embedding',
}

export interface IngestJobData {
  repositoryId: string;
  userId: string;
  url: string;
  repoPath: string;
}

export interface EmbeddingJobData {
  fileId: string;
  content: string;
  metadata: {
    path: string;
    language: string;
    imports: string[];
    exports: string[];
    functions: string[];
  };
}

export const queues = {
  ingest: new Queue<IngestJobData>(QueueName.INGEST, { connection }),
  embedding: new Queue<EmbeddingJobData>(QueueName.EMBEDDING, { connection }),
};

export async function enqueueIngest(data: IngestJobData): Promise<Job<IngestJobData>> {
  return queues.ingest.add('process-repo', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 500,
  });
}

export async function enqueueEmbedding(data: EmbeddingJobData): Promise<Job<EmbeddingJobData>> {
  return queues.embedding.add('generate-embedding', data, {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 1000,
    removeOnFail: 500,
  });
}

export { connection };
