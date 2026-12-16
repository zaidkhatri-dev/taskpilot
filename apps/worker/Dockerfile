# syntax=docker/dockerfile:1

# Build from the monorepo root:
#   docker build -f apps/worker/Dockerfile -t taskpilot-worker .

FROM oven/bun:1.3.14-alpine AS base
WORKDIR /app

# 1. Prune the monorepo down to what the worker needs
FROM base AS pruner
COPY . .
RUN bunx turbo@2.10.13 prune worker --docker

# 2. Install dependencies, then build workspace packages and the worker
FROM base AS builder
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/bun.lock ./bun.lock
RUN bun install --frozen-lockfile

COPY --from=pruner /app/out/full/ .
RUN bunx turbo run build --filter=worker

# 3. Runtime
FROM oven/bun:1.3.14-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app ./

WORKDIR /app/apps/worker
USER bun

CMD ["bun", "dist/index.js"]