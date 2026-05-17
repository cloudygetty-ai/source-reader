import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const EMBEDDING_MODEL = 'text-embedding-3-small';
const EMBEDDING_DIMENSION = 1536;

export async function embed(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
  });
  return response.data[0].embedding;
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: texts,
  });
  return response.data.map(d => d.embedding);
}

export function prepareCodeForEmbedding(code: string, metadata: {
  path: string;
  language: string;
  imports: string[];
  exports: string[];
  functions: string[];
}): string {
  const summary = [
    `File: ${metadata.path}`,
    `Language: ${metadata.language}`,
    `Imports: ${metadata.imports.join(', ')}`,
    `Exports: ${metadata.exports.join(', ')}`,
    `Functions: ${metadata.functions.join(', ')}`,
    '',
    code,
  ].join('\n');

  // Truncate for embedding model limits (~8000 tokens)
  return summary.slice(0, 32000);
}

export { EMBEDDING_DIMENSION, EMBEDDING_MODEL };
