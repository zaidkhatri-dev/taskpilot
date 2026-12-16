# syntax=docker/dockerfile:1

# Build from the monorepo root:
#   docker build -f apps/server/Dockerfile -t taskpilot-server .

FROM oven/bun:1.3.14-alpine AS base
WORKDIR /app

# 1. Prune the monorepo down to what the server needs
FROM base AS pruner
COPY . .
RUN bunx turbo@2.10.13 prune server --docker

# 2. Install dependencies, then build workspace packages and the server
FROM base AS builder
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/bun.lock ./bun.lock
RUN bun install --frozen-lockfile

COPY --from=pruner /app/out/full/ .
RUN mkdir -p apps/server/public
RUN bunx turbo run build --filter=server

# 3. Runtime
FROM oven/bun:1.3.14-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8000

# Copy the whole built workspace. Bun's linked node_modules layout keeps
# symlinks inside each app and package, so copying everything is the safe way.
COPY --from=builder /app ./

WORKDIR /app/apps/server
USER bun
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:'+(process.env.PORT||8000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["bun", "dist/index.js"]