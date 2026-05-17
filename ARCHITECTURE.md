# Architecture — Source Code Reader

## Data Flow

```
GitHub URL
    ↓
POST /api/repository/clone
    ↓
Enqueue Ingest Job (BullMQ)
    ↓
Ingest Worker
    ├─ Clone repo
    ├─ Scan files
    ├─ Parse AST (JS/TS)
    ├─ Store files → PostgreSQL
    └─ Enqueue Embedding Jobs
        ↓
Embedding Worker (x10 concurrent)
    ├─ Generate OpenAI embedding
    └─ Update file with vector
        ↓
PostgreSQL (pgvector)
    ↓
Semantic Search (cosine similarity)
    ↓
Mobile App / Web Client
```

## Module Structure

```
backend/
├── core/               # Shared services
│   ├── parser/        # Babel AST extraction
│   ├── analyzer/      # Dependency graph
│   ├── vector/        # OpenAI embeddings
│   ├── storage/       # Prisma client
│   └── queue/         # BullMQ setup
├── modules/           # Feature modules
│   ├── repository/    # Clone, analyze
│   ├── files/         # File retrieval
│   ├── search/        # Semantic search
│   └── github/        # Git operations
└── workers/           # Background jobs
    ├── ingest.worker.ts
    └── embedding.worker.ts
```

## Concurrency Model

- **Ingest Worker:** 2 concurrent (I/O bound: cloning + file ops)
- **Embedding Worker:** 10 concurrent (network bound: OpenAI API)
- **Rate Limits:**
  - Ingest: 5 repos/minute
  - Embedding: 500 embeddings/minute (OpenAI tier-based)

## Queue Design

### Ingest Queue
- **Job:** Clone → Parse → Store
- **Progress:** 0% → 10% (clone) → 20% (scan) → 80% (process) → 100%
- **Retry:** 3 attempts, exponential backoff
- **Output:** `{ filesProcessed, fileIds }`

### Embedding Queue
- **Job:** Generate embedding → Store vector
- **Progress:** 0% → 30% (prepare) → 70% (embed) → 100% (store)
- **Retry:** 5 attempts, exponential backoff (handle rate limits)
- **Output:** `{ fileId, embeddingDimension }`

## Telemetry

- **Health:** Worker uptime, queue depth, failed jobs
- **Pressure:** Parse latency, embedding queue lag, API throttles
- **Efficiency:** Memory per job, DB connection usage, cache hit rate
