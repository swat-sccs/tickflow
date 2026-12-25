# Next is built and served by Bun here, and not every Bun version can do that
# (1.3.11 fails with Next 16.5.3). The Image workflow checks the pair.
FROM oven/bun:1.5.0 AS base
WORKDIR /app

# Install dependencies first so these layers are cached between builds.
# The postinstall step runs `prisma generate`, which needs the config and schema.
COPY package.json bun.lock prisma.config.ts ./
COPY prisma ./prisma

FROM base AS build
RUN bun install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build && rm -rf .next/cache

# The final image has no development packages, source code or build cache.
FROM base
ENV NODE_ENV=production
RUN bun install --frozen-lockfile --production

COPY next.config.ts healthcheck.mjs ./
COPY public ./public
# Next writes its runtime cache under .next, so the user below must own it.
COPY --from=build --chown=bun:bun /app/.next ./.next

ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Run as the unprivileged user that ships with the bun image.
USER bun

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=10s --start-period=60s --retries=4 \
  CMD ["bun", "healthcheck.mjs"]

# compose.swarm.yml overrides this to run migrations first.
CMD ["bun", "run", "start"]
