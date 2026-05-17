import ingestWorker from './ingest.worker';
import embeddingWorker from './embedding.worker';

console.log('🔧 Starting workers...');
console.log('✓ Ingest worker ready');
console.log('✓ Embedding worker ready');

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down workers...');
  await ingestWorker.close();
  await embeddingWorker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Shutting down workers...');
  await ingestWorker.close();
  await embeddingWorker.close();
  process.exit(0);
});
