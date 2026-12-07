# Production image for the TBM website.
# The single `worker` target is reused for the Next.js app, Payload migrations
# and the BullMQ worker. The app container runs `pnpm build && pnpm start` after
# the database is migrated, so static pages are generated with real data.

FROM node:22.23.5-alpine AS base
RUN apk add --no-cache libc6-compat
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---------- Application, migration runner and background worker ----------
# One source-complete target is used for `pnpm build && pnpm start`, `payload
# migrate` and the BullMQ worker. Keeping the source and full dependency tree
# means the Next.js build can run after migrations exist in the database.
FROM base AS worker
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
# .dockerignore keeps local node_modules, .next, git data and uploads out of the
# image, so copying the source tree here stays small.
COPY . .

RUN mkdir -p public/media private/content-automation-assets

CMD ["pnpm", "run", "worker:prod"]
