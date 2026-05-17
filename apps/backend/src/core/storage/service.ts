import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export interface CreateFileInput {
  repositoryId: string;
  path: string;
  language: string;
  content: string;
  astJson?: any;
  embedding?: string;
}

export interface VectorSearchResult {
  id: string;
  path: string;
  language: string;
  content: string;
  similarity: number;
}

export async function createFile(data: CreateFileInput) {
  return prisma.file.create({ data });
}

export async function createFilesBatch(files: CreateFileInput[]) {
  return prisma.file.createMany({ data: files });
}

export async function getFile(id: string) {
  return prisma.file.findUnique({
    where: { id },
    select: {
      id: true,
      path: true,
      language: true,
      content: true,
      astJson: true,
    },
  });
}

export async function listFilesByRepo(repositoryId: string) {
  return prisma.file.findMany({
    where: { repositoryId },
    select: {
      id: true,
      path: true,
      language: true,
    },
    orderBy: { path: 'asc' },
  });
}

export async function vectorSearch(
  query: string,
  repositoryId: string,
  limit: number = 10
): Promise<VectorSearchResult[]> {
  return prisma.$queryRaw<VectorSearchResult[]>`
    SELECT 
      id,
      path,
      language,
      content,
      1 - (embedding <=> ${query}::vector) AS similarity
    FROM "File"
    WHERE "repositoryId" = ${repositoryId}
    ORDER BY embedding <=> ${query}::vector
    LIMIT ${limit}
  `;
}

export async function updateFileEmbedding(id: string, embedding: number[]) {
  return prisma.file.update({
    where: { id },
    data: {
      embedding: `[${embedding.join(',')}]`,
    },
  });
}

export async function createRepository(data: {
  name: string;
  url?: string;
  userId: string;
}) {
  return prisma.repository.create({ data });
}

export async function getRepository(id: string) {
  return prisma.repository.findUnique({
    where: { id },
    include: {
      files: {
        select: {
          id: true,
          path: true,
          language: true,
        },
      },
    },
  });
}
