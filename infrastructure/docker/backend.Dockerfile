FROM node:20-alpine AS base

# Dependencies stage
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/graph/package.json ./packages/graph/
COPY packages/parser/package.json ./packages/parser/
COPY packages/embeddings/package.json ./packages/embeddings/
COPY apps/backend/package.json ./apps/backend/
RUN npm ci

# Builder stage
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build --workspace=packages/shared
RUN npm run build --workspace=packages/graph
RUN npm run build --workspace=packages/parser
RUN npm run build --workspace=packages/embeddings
RUN npm run build --workspace=apps/backend
RUN npx prisma generate --schema=./apps/backend/prisma/schema.prisma

# Runner stage
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 backend

COPY --from=builder --chown=backend:nodejs /app/apps/backend/dist ./dist
COPY --from=builder --chown=backend:nodejs /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=backend:nodejs /app/packages/graph/dist ./packages/graph/dist
COPY --from=builder --chown=backend:nodejs /app/packages/parser/dist ./packages/parser/dist
COPY --from=builder --chown=backend:nodejs /app/packages/embeddings/dist ./packages/embeddings/dist
COPY --from=builder --chown=backend:nodejs /app/apps/backend/prisma ./prisma
COPY --from=builder --chown=backend:nodejs /app/node_modules ./node_modules

USER backend

EXPOSE 3000

CMD ["node", "dist/index.js"]
