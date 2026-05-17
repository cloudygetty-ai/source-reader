# PROJECT.md — Source Code Reader

## Purpose
Analyze source code repositories through AST parsing, dependency mapping, and semantic search.

## Stack
- **Backend:** Node.js, Express, Prisma, PostgreSQL, pgvector
- **Mobile:** React Native, Expo Router, TypeScript
- **Analysis:** Babel (AST), OpenAI embeddings

## Architecture

### Data Flow
```
GitHub Clone → File Scan → AST Parse → Embedding → PostgreSQL
                                                         ↓
Mobile App ← REST API ← Semantic Search ← Vector Similarity
```

### Modules
- `services/parser.ts` — Babel AST extraction
- `services/analyzer.ts` — Dependency graph + cycle detection
- `services/embedder.ts` — OpenAI embedding generation
- `services/github.ts` — Repository cloning + file scanning
- `routes/repository.ts` — Clone + analyze endpoints
- `routes/files.ts` — File content retrieval
- `routes/search.ts` — Semantic + text search

## Constraints
- **Languages:** TypeScript, JavaScript, Python, Java, Kotlin, Swift, C++, C#
- **AST Parsing:** TypeScript/JavaScript only (Babel)
- **Embeddings:** text-embedding-3-small (1536 dimensions)
- **Database:** Requires pgvector extension

## Current State
- ✅ Backend scaffolded
- ✅ Mobile UI complete
- ⏳ Testing pending
- ⏳ Deployment pending

## Next Steps
1. Test backend locally with sample repo
2. Add unit tests for parser + analyzer
3. Optimize embedding batch processing
4. Add GitHub OAuth for private repos
5. Deploy backend to Fly.io
6. Deploy mobile to TestFlight/Play Console
