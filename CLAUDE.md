# CLAUDE.md — Source Code Reader

## Prime Directive
**Maximum Leverage, Minimum Surface Area.**
Reject any change that expands system footprint without 2× gain in resilience, clarity, or capability.

## Core Principles
- **Modular Thinking** — One file, one job
- **Iterative Refinement** — Working first, refined second
- **Context-Driven Reasoning** — Follow existing patterns
- **Clarity Over Cleverness** — Readable in one glance

## Architecture Rules
- **Eventual consistency** — System A survives System B offline
- **No hidden state** — Every transition reproducible from logs
- **5-second rule** — Function output predictable in one glance
- **Layer discipline** — Dependencies flow one direction

## Telemetry Requirement
Every non-trivial module answers at runtime:
- **HEALTH** — Am I alive?
- **PRESSURE** — How hard am I working?
- **EFFICIENCY** — What am I leaking?

## Stack Decisions

### Backend
- **Express** — Minimal, proven, fast
- **Prisma** — Type-safe ORM with migrations
- **PostgreSQL + pgvector** — Vector similarity search
- **Babel** — AST parsing for JS/TS
- **OpenAI** — Embedding generation

### Mobile
- **React Native + Expo** — Cross-platform, hot reload
- **Expo Router** — File-based routing
- **Zustand** — Minimal global state
- **WebView** — Syntax highlighting (highlight.js)

## File Organization
```
apps/
  backend/          # Express API
    src/
      routes/       # REST endpoints
      services/     # Business logic
      db/           # Prisma client
  mobile/           # React Native
    app/            # Expo Router screens
    components/     # Reusable UI
    lib/            # API client, store
```

## Conventions
- **TypeScript everywhere** — No `any` without comment
- **ESM modules** — `.js` extensions in imports
- **Prisma naming** — PascalCase models, camelCase fields
- **API routes** — `/api/<resource>/<action>`
- **Error handling** — Try/catch with specific error messages

## Next Steps
1. Test backend with real repo clone
2. Verify embedding storage + retrieval
3. Add unit tests for parser/analyzer
4. Deploy backend to Fly.io
5. Push to cloudygetty-ai/source-reader
