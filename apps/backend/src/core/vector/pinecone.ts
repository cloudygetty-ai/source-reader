import { Pinecone } from '@pinecone-database/pinecone';
import { embed, EMBEDDING_DIMENSION } from '../vector';

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

const INDEX_NAME = 'source-reader';

export async function initPineconeIndex() {
  const indexes = await pinecone.listIndexes();
  
  if (!indexes.indexes?.find(i => i.name === INDEX_NAME)) {
    await pinecone.createIndex({
      name: INDEX_NAME,
      dimension: EMBEDDING_DIMENSION,
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1',
        },
      },
    });
  }

  return pinecone.index(INDEX_NAME);
}

export async function upsertEmbedding(
  fileId: string,
  embedding: number[],
  metadata: {
    repositoryId: string;
    path: string;
    language: string;
    content: string;
  }
) {
  const index = await initPineconeIndex();
  
  await index.upsert([
    {
      id: fileId,
      values: embedding,
      metadata: {
        repositoryId: metadata.repositoryId,
        path: metadata.path,
        language: metadata.language,
        contentPreview: metadata.content.slice(0, 1000),
      },
    },
  ]);
}

export async function semanticSearch(
  query: string,
  repositoryId: string,
  topK: number = 10
) {
  const index = await initPineconeIndex();
  const queryEmbedding = await embed(query);

  const results = await index.query({
    vector: queryEmbedding,
    topK,
    filter: { repositoryId },
    includeMetadata: true,
  });

  return results.matches.map(m => ({
    fileId: m.id,
    score: m.score || 0,
    metadata: m.metadata,
  }));
}

export async function deleteRepositoryVectors(repositoryId: string) {
  const index = await initPineconeIndex();
  await index.deleteMany({ repositoryId });
}
