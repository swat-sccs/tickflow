# tickflow

Project and ticket tracker for the Swarthmore College Computer Society,
running at <https://tickflow.sccs.swarthmore.edu>.

Built with Next.js (App Router), Prisma 7 and PostgreSQL, using
[bun](https://bun.sh) as the package manager and runtime.

## Local development

With Docker (app and database):

```bash
docker compose up --build
```

The app is served on <http://localhost:3000>; migrations run on startup.

Without Docker, start a PostgreSQL server and point `DATABASE_URL` at it:

```bash
bun install
echo 'DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tickflow' > .env
bunx prisma migrate deploy
bun run dev
```

`prisma/seed.mjs` inserts sample members, memberships and tickets
(`DATABASE_URL=... bun prisma/seed.mjs`).

## Checks

```bash
bun run lint
bunx tsc --noEmit
bun run build
```

CI runs the same checks on every pull request. It also builds the production
image, starts `compose.swarm.yml` with it and requests the pages.

## Configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `BASIC_AUTH_USER`, `BASIC_AUTH_PASSWORD` | no | When both are set, the whole site requires HTTP Basic auth |

## Releases and deployment

See [release.md](release.md). Pushing a `vX.Y.Z` tag runs the Build
workflow; when it succeeds the repository is mirrored to the SCCS GitLab,
whose CI builds `registry.sccs.swarthmore.edu/sccs/tickflow:<tag>` and
deploys `compose.swarm.yml` to the swarm. Merging to `main` alone does not
deploy.
