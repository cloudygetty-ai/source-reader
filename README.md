# Source Reader

Code intelligence platform with multi-language parsing, semantic search, and symbol cross-referencing.

## Architecture

```
source-reader/
├── apps/
│   ├── mobile/          # React Native + Expo
│   └── backend/         # Express API
├── packages/
│   ├── shared/          # TypeScript types
│   ├── parser/          # tree-sitter parsers
│   ├── graph/           # Symbol graph builder
│   ├── embeddings/      # Pinecone + OpenAI
│   ├── ui/              # Shared UI components
│   └── sdk/             # TypeScript API client
├── workers/
│   ├── ingest/          # Repository cloning + parsing
│   └── embeddings/      # Vector generation
├── infrastructure/
│   ├── docker/          # Dockerfiles + compose
│   ├── terraform/       # AWS infrastructure
│   └── k8s/            # Kubernetes manifests
└── turbo.json          # Turborepo config
```

## Features

### Multi-Language Parsing
- TypeScript, JavaScript, Python, Go, Rust via tree-sitter
- Extract functions, classes, methods, imports, exports
- Build AST for each file

### Symbol Graph Layer
- **Definitions** — Find where symbols are defined
- **References** — Find all usages of a symbol
- **Call Graph** — Function A → calls → Function B
- **Inheritance** — Class extends/implements relationships
- **Callers** — Who calls this function?

### Semantic Search
- OpenAI embeddings (text-embedding-3-small)
- Pinecone vector database
- Search by natural language query

### Dependency Analysis
- File-level dependency graph
- Detect circular dependencies
- Incremental graph updates (checksum-based)

### Server-Side Graph Rendering
- Graphology layouts (force-atlas2, circular)
- JSON output for mobile consumption
- No heavy graph libraries on mobile

## Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 16+ with pgvector
- Redis
- Pinecone account
- OpenAI API key

### Install Dependencies
```bash
npm install
```

### Database Setup
```bash
cd apps/backend
npx prisma migrate dev
```

### Environment Variables
```bash
cp apps/backend/.env.example apps/backend/.env
# Fill in: DATABASE_URL, REDIS_HOST, REDIS_PORT, OPENAI_API_KEY, PINECONE_API_KEY
```

### Development
```bash
# All services
npm run dev

# Specific services
npm run backend
npm run mobile
npm run workers
```

### Docker
```bash
cd infrastructure/docker
docker-compose up
```

## API Endpoints

### Repositories
- `POST /api/repository/clone` — Clone repository
- `GET /api/repository/:id` — Get status
- `GET /api/repository/:id/analyze` — Dependency metrics

### Files
- `GET /api/files/:id` — File content + AST
- `GET /api/files/repo/:repoId` — List all files

### Search
- `POST /api/search` — Semantic search (Pinecone)
- `POST /api/search/text` — Text search (PostgreSQL)

### Symbols
- `GET /api/symbols/file/:fileId` — Symbols in file
- `GET /api/symbols/:symbolId/references` — All references
- `GET /api/symbols/:symbolId/call-graph` — Call edges
- `GET /api/symbols/:symbolId/inheritance` — Inheritance chain
- `GET /api/symbols/repo/:repositoryId/find?name=X` — Find by name

### Graph
- `GET /api/graph/:repositoryId?algorithm=force|circular` — Layout
- `GET /api/graph/:repositoryId/critical-path?targetFile=X` — Dependency path

## Stack

**Backend:** Express, Prisma, PostgreSQL (pgvector), BullMQ, Redis, tree-sitter, Graphology, Pinecone  
**Mobile:** React Native, Expo Router, TypeScript, Zustand  
**Workers:** Node.js background jobs  
**Infrastructure:** Docker, Kubernetes (planned), Terraform (planned)

## Docs

- [Architecture](./ARCHITECTURE.md)
- [Symbol Graph](./SYMBOL_GRAPH.md)
- [Project Context](./PROJECT.md)
- [TODO](./TODO.md)
