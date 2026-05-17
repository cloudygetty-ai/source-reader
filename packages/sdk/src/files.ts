import { HttpClient } from './client';
import { File, Symbol } from './types';

export class FilesAPI {
  constructor(private client: HttpClient) {}

  async get(id: string): Promise<File> {
    return this.client.get(`/api/files/${id}`);
  }

  async listByRepository(repositoryId: string): Promise<File[]> {
    return this.client.get(`/api/files/repo/${repositoryId}`);
  }

  async getSymbols(fileId: string): Promise<Symbol[]> {
    return this.client.get(`/api/symbols/file/${fileId}`);
  }
}
