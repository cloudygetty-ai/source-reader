# Source Code Reader

Parse, analyze, and search source code repositories with semantic understanding.

## Architecture

- **Backend:** Express + Prisma + PostgreSQL (pgvector) + BullMQ + Redis
- **Mobile:** React Native (Expo) + TypeScript
- **Analysis:** Babel AST parsing + OpenAI embeddings
- **Workers:** Async job processing for ingestion + embedding generation

## Features

- **Repository Cloning** — GitHub integration
- **AST Parsing** — TypeScript/JavaScript structure extraction
- **Dependency Graph** — Visualize module relationships + detect cycles
- **Semantic Search** — Natural language code queries via embeddings
- **Syntax Highlighting** — Code viewer with highlight.js

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ with pgvector extension
- Redis 6+
- OpenAI API key

### Backend

```bash
cd apps/backend
npm install

# Setup database
createdb source_reader
psql source_reader -c "CREATE EXTENSION vector;"

# Configure environment
cp .env.example .env
# Edit .env with DATABASE_URL and OPENAI_API_KEY

# Run migrations
npm run migrate

# Start server
npm run dev

# In separate terminal: Start workers
npm run workers
```

### Mobile

```bash
cd apps/mobile
npm install

# Configure API URL
export EXPO_PUBLIC_API_URL=http://localhost:3000/api

# Start Expo
npm start
```

## Usage

### Clone Repository

```bash
POST /api/repository/clone
{
  "url": "https://github.com/username/repo",
  "userId": "demo-user"
}
```

### Search Code

```bash
POST /api/search
{
  "query": "authentication middleware",
  "repositoryId": "clx...",
  "limit": 10
}
```

### Analyze Dependencies

```bash
GET /api/repository/:id/analyze
```

## Database Schema

```prisma
model Repository {
  id        String   @id
  name      String
  url       String?
  userId    String
  files     File[]
}

model File {
  id           String
  repositoryId String
  path         String
  language     String
  content      String
  astJson      Json?
  embedding    vector(1536)?
}
```

## Telemetry

- **Health:** `/health` endpoint, parser uptime
- **Pressure:** Parse latency, embedding queue depth
- **Efficiency:** Memory per file, DB connection pool

## Stack

- Express + Helmet + Cors
- Prisma + PostgreSQL + pgvector
- @babel/parser + @babel/traverse
- OpenAI embeddings (text-embedding-3-small)
- React Native + Expo Router
- Zustand + Axios
- WebView + highlight.js

## License

MIT
