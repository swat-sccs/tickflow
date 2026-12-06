FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies first so this layer is cached between builds.
# The postinstall step runs `prisma generate`, which needs the config and schema.
COPY package.json bun.lock prisma.config.ts ./
COPY prisma ./prisma
RUN bun install --frozen-lockfile

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Run as the unprivileged user that ships with the bun image. Next writes
# its runtime cache under .next, so that directory must be writable.
RUN chown -R bun:bun /app/.next
USER bun

EXPOSE 3000

# compose.swarm.yml overrides this to run migrations first.
CMD ["bun", "run", "start"]
