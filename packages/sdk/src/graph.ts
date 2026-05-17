import { HttpClient } from './client';
import { GraphLayout, CallGraph, InheritanceChain, Symbol } from './types';

export class GraphAPI {
  constructor(private client: HttpClient) {}

  async getLayout(
    repositoryId: string,
    algorithm: 'force' | 'circular' = 'force'
  ): Promise<GraphLayout> {
    return this.client.get(`/api/graph/${repositoryId}`, { algorithm });
  }

  async getCriticalPath(repositoryId: string, targetFile: string): Promise<{ path: string[] }> {
    return this.client.get(`/api/graph/${repositoryId}/critical-path`, { targetFile });
  }

  async getCallGraph(symbolId: string): Promise<CallGraph> {
    return this.client.get(`/api/symbols/${symbolId}/call-graph`);
  }

  async getInheritanceChain(symbolId: string): Promise<InheritanceChain> {
    return this.client.get(`/api/symbols/${symbolId}/inheritance`);
  }

  async getReferences(symbolId: string): Promise<Array<{
    id: string;
    fromSymbol: Symbol;
    toSymbol: Symbol;
    referenceType: string;
    line: number;
    column: number;
  }>> {
    return this.client.get(`/api/symbols/${symbolId}/references`);
  }
}
