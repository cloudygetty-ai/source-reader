FROM node:20-alpine AS base

ARG WORKER_NAME

# Dependencies stage
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/graph/package.json ./packages/graph/
COPY packages/parser/package.json ./packages/parser/
COPY packages/embeddings/package.json ./packages/embeddings/
COPY workers/${WORKER_NAME}/package.json ./workers/${WORKER_NAME}/
RUN npm ci

# Builder stage
FROM base AS builder
WORKDIR /app
ARG WORKER_NAME
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build --workspace=packages/shared
RUN npm run build --workspace=packages/graph
RUN npm run build --workspace=packages/parser
RUN npm run build --workspace=packages/embeddings
RUN npm run build --workspace=workers/${WORKER_NAME}

# Runner stage
FROM base AS runner
WORKDIR /app
ARG WORKER_NAME

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 worker

COPY --from=builder --chown=worker:nodejs /app/workers/${WORKER_NAME}/dist ./dist
COPY --from=builder --chown=worker:nodejs /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=worker:nodejs /app/packages/graph/dist ./packages/graph/dist
COPY --from=builder --chown=worker:nodejs /app/packages/parser/dist ./packages/parser/dist
COPY --from=builder --chown=worker:nodejs /app/packages/embeddings/dist ./packages/embeddings/dist
COPY --from=builder --chown=worker:nodejs /app/node_modules ./node_modules

USER worker

CMD ["node", "dist/index.js"]
