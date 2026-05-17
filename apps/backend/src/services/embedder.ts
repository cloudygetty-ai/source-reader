import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function embed(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts,
  });
  return response.data.map(d => d.embedding);
}

export function prepareCodeForEmbedding(code: string, metadata: any): string {
  // Combine code with metadata for better semantic search
  const summary = [
    `File: ${metadata.path}`,
    `Language: ${metadata.language}`,
    `Imports: ${metadata.imports.join(', ')}`,
    `Exports: ${metadata.exports.join(', ')}`,
    `Functions: ${metadata.functions.join(', ')}`,
    '',
    code,
  ].join('\n');

  // Truncate if too long (max ~8000 tokens for embedding model)
  return summary.slice(0, 32000);
}
