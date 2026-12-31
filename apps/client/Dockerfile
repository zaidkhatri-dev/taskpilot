# syntax=docker/dockerfile:1

FROM oven/bun:1.4.5-alpine AS base
WORKDIR /app

# 1. Prune the monorepo down to what the client needs
FROM base AS pruner
COPY . .
RUN bunx turbo prune client --docker

# 2. Install dependencies, then build workspace packages and the Next.js app
FROM base AS builder
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/bun.lock ./bun.lock
RUN bun install --frozen-lockfile

COPY --from=pruner /app/out/full/ .
RUN mkdir -p apps/client/public

# No default on purpose: a build without the real URL should fail, not ship localhost.
ARG NEXT_API_URL
ARG NEXT_PUBLIC_WS_URL
ENV NEXT_API_URL=$NEXT_API_URL
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_API_URL" || (echo "NEXT_API_URL build arg is required" && exit 1)
RUN test -n "$NEXT_PUBLIC_WS_URL" || (echo "NEXT_PUBLIC_WS_URL build arg is required" && exit 1)

RUN bunx turbo run build --filter=client

# 3. Runtime: Next.js standalone output on Node
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

COPY --from=builder --chown=node:node /app/apps/client/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/client/.next/static ./apps/client/.next/static
COPY --from=builder --chown=node:node /app/apps/client/public ./apps/client/public

USER node
EXPOSE 3000

CMD ["node", "apps/client/server.js"]