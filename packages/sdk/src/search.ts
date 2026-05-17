import { HttpClient } from './client';
import { SearchResult, Symbol } from './types';

export class SearchAPI {
  constructor(private client: HttpClient) {}

  async semantic(repositoryId: string, query: string, topK: number = 10): Promise<SearchResult[]> {
    return this.client.post('/api/search', { repositoryId, query, topK });
  }

  async text(repositoryId: string, query: string): Promise<SearchResult[]> {
    return this.client.post('/api/search/text', { repositoryId, query });
  }

  async symbols(repositoryId: string, name: string): Promise<Symbol[]> {
    return this.client.get(`/api/symbols/repo/${repositoryId}/find`, { name });
  }
}
