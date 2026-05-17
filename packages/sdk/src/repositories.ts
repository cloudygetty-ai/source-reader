import { HttpClient } from './client';
import { Repository, IngestionStatus } from './types';

export class RepositoriesAPI {
  constructor(private client: HttpClient) {}

  async create(url: string, userId: string): Promise<Repository> {
    return this.client.post('/api/repository/clone', { url, userId });
  }

  async get(id: string): Promise<Repository> {
    return this.client.get(`/api/repository/${id}`);
  }

  async getStatus(id: string): Promise<IngestionStatus> {
    return this.client.get(`/api/repository/${id}/status`);
  }

  async analyze(id: string): Promise<{
    totalFiles: number;
    dependencies: number;
    cycles: string[][];
    metrics: {
      averageDependencies: number;
      maxDependencies: number;
    };
  }> {
    return this.client.get(`/api/repository/${id}/analyze`);
  }

  async delete(id: string): Promise<void> {
    return this.client.delete(`/api/repository/${id}`);
  }

  async pollStatus(
    id: string,
    onProgress?: (status: IngestionStatus) => void,
    intervalMs: number = 2000
  ): Promise<IngestionStatus> {
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          const status = await this.getStatus(id);

          if (onProgress) {
            onProgress(status);
          }

          if (status.status === 'completed') {
            resolve(status);
          } else if (status.status === 'failed') {
            reject(new Error(status.error || 'Ingestion failed'));
          } else {
            setTimeout(poll, intervalMs);
          }
        } catch (error) {
          reject(error);
        }
      };

      poll();
    });
  }
}
