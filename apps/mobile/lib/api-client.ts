import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const client = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

export interface Repository {
  id: string;
  name: string;
  url?: string;
  createdAt: string;
}

export interface FileMetadata {
  id: string;
  path: string;
  language: string;
}

export interface FileContent extends FileMetadata {
  content: string;
  astJson?: any;
}

export interface SearchResult {
  id: string;
  path: string;
  language: string;
  content: string;
  similarity: number;
}

export const api = {
  repository: {
    clone: (url: string, userId: string) =>
      client.post<{ repositoryId: string; filesProcessed: number }>('/repository/clone', {
        url,
        userId,
      }),
    analyze: (id: string) =>
      client.get<{
        metrics: any;
        cycles: string[][];
        graph: Record<string, string[]>;
      }>(`/repository/${id}/analyze`),
  },
  files: {
    get: (id: string) => client.get<FileContent>(`/files/${id}`),
    list: (repoId: string) => client.get<FileMetadata[]>(`/files/repo/${repoId}`),
  },
  search: {
    semantic: (query: string, repositoryId: string, limit = 10) =>
      client.post<SearchResult[]>('/search', { query, repositoryId, limit }),
    text: (query: string, repositoryId: string) =>
      client.post<FileContent[]>('/search/text', { query, repositoryId }),
  },
};
