export interface Repository {
  id: string;
  name: string;
  url: string;
  userId: string;
  createdAt: string;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  progress?: number;
  error?: string;
}

export interface File {
  id: string;
  repositoryId: string;
  path: string;
  language: string;
  content: string;
  astJson?: any;
}

export interface Symbol {
  id: string;
  fileId: string;
  name: string;
  type: string;
  startLine: number;
  endLine: number;
  signature?: string;
}

export interface SearchResult {
  fileId: string;
  path: string;
  language: string;
  score: number;
  snippet?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  size: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphLayout {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface CallEdge {
  targetSymbolId: string;
  targetName: string;
  targetFile: string;
  line: number;
}

export interface CallGraph {
  calls: CallEdge[];
  calledBy: CallEdge[];
}

export interface InheritanceChain {
  extends: Symbol[];
  implements: Symbol[];
  extendedBy: Symbol[];
  implementedBy: Symbol[];
}

export interface IngestionStatus {
  repositoryId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  filesProcessed: number;
  totalFiles?: number;
  error?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface ClientConfig {
  baseUrl: string;
  apiKey?: string;
  timeout?: number;
}

export class SourceReaderError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'SourceReaderError';
  }
}
