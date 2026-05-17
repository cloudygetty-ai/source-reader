# TODO.md — Source Code Reader

## High Priority
- [ ] Test repository cloning with real GitHub repo
- [ ] Verify pgvector extension + embedding storage
- [ ] Add error handling for network timeouts
- [ ] Implement retry logic for OpenAI API
- [ ] Add request rate limiting

## Medium Priority
- [ ] GitHub OAuth integration
- [ ] Support for Python/Java/Kotlin AST parsing
- [ ] Dependency graph visualization component
- [ ] Export analysis reports as PDF/JSON
- [ ] Add file filtering (ignore node_modules, etc.)

## Low Priority
- [ ] Workspace/monorepo support
- [ ] Diff analysis between commits
- [ ] Code quality metrics (complexity, duplication)
- [ ] Multi-language embedding support
- [ ] Real-time collaboration on analysis

## Testing
- [ ] Unit tests: parser, analyzer, embedder
- [ ] Integration tests: API endpoints
- [ ] E2E tests: clone → parse → search flow
- [ ] Load tests: 1000+ file repos

## DevOps
- [ ] Docker compose for local dev
- [ ] GitHub Actions CI/CD
- [ ] Fly.io deployment config
- [ ] Database backup strategy
- [ ] Monitoring + alerting (Sentry)

## Debt
- [ ] Extract AST traversal logic to shared utility
- [ ] Optimize embedding batch size (currently 10)
- [ ] Add connection pooling for PostgreSQL
- [ ] Cache parsed ASTs to avoid re-parsing
