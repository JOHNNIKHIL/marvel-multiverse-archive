# Marvel Multiverse Archive — Foundation Pack 0.1.0

This is an integration pack for the existing Next.js project. It is not a replacement for the user's repository and intentionally does **not** contain `.env`, credentials, `node_modules`, `.next`, or a lockfile.

## What is included

- `prisma/schema.prisma`: foundational PostgreSQL schema for catalogue, universes/continuities, people, characters, cast/crew, episodes, watch tracking, favourites, collections, recommendations, source provenance and verification.
- `prisma7.config.ts`: Prisma 7.10+ CLI config, using `DIRECT_URL` for migration/admin operations.
- `lib/prisma.ts`: one reusable Prisma Client instance using `@prisma/adapter-pg` and runtime `DATABASE_URL`.
- `scripts/seed.ts` + `data/mcu-feature-films.json`: idempotent starter seed for the MCU feature-film release-order list reproduced in the cited Disney+ guide.
- `app/`: an initial responsive cinematic archive dashboard. It is deliberately database-independent until the schema migration is applied.
- `docs/`: research notes, source register, data-quality rules, and staged setup instructions.

## Important scope statement

The seed is **not** a complete Marvel screen-adaptation catalogue. It contains the MCU feature-film list from the official Disney+ watch guide, including announced/upcoming entries represented as such. It does not pretend to cover Fox X-Men, Sony Spider-Man, pre-MCU films, Blade, Punisher, Ghost Rider, Fantastic Four historical adaptations, live-action TV, animation, anime, shorts, One-Shots, cancelled projects or every regional release. Those should be added through source-backed research and reviewed import batches.

## Project layout assumption

The supplied VS Code screenshot shows a root-level `app/` directory and no `src/` directory. Therefore the Prisma generator writes to `../generated/prisma`, which resolves to the project-root `generated/prisma`. The import in `lib/prisma.ts` is `@/generated/prisma/client` and assumes the existing `@/*` alias maps to the project root.

If your actual project uses `src/app`, do not copy blindly: change generator output to `../src/generated/prisma` and adjust the import path.

## Do not overwrite the user's credentials

Keep the existing root `.env` file. It should contain:
- `DATABASE_URL`: Supabase Transaction Pooler (port 6543) for runtime/serverless traffic. For Supabase, append `?pgbouncer=true` if required by the pooler configuration; follow current Supabase/Prisma docs and do not duplicate query parameters.
- `DIRECT_URL`: Supabase Session Pooler (port 5432) for Prisma CLI migrations, because the user's project is using the Ireland pooler and has already verified this endpoint.

Never commit `.env`. Configure both variables separately in Vercel Project Settings → Environment Variables. The Prisma CLI config uses `DIRECT_URL`; the application adapter uses `DATABASE_URL`.

## Compatibility notes

The user has Prisma CLI package `@prisma/prisma7@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg@8.23.1`, and Node.js 24.21.0. The config import intentionally uses `@prisma/prisma7/config`, matching the installed package's generated config style. Prisma 7 requires a driver adapter for Prisma Client.

The Prisma schema uses the ESM-first `prisma-client` generator. The official Prisma 7 quickstart asks for ESM (`"type": "module"`) and a generated client import from the custom output folder. Check the current `package.json` before changing it. Do not replace the package manifest or lockfile wholesale.

## Merge instructions

1. Back up/commit the current repository before merging.
2. Extract this ZIP into the existing project root and allow folders/files to merge.
3. Replace `prisma/schema.prisma` and `prisma7.config.ts` with the supplied versions.
4. Replace `app/page.tsx`, `app/layout.tsx`, and `app/globals.css` only if you want to use the included first dashboard screen.
5. Add the ESM package setting if not already present: `npm pkg set type=module`.
6. Install any missing dependency: `npm install server-only` (usually already available through Next.js) and add `tsx` for the seed script with `npm install -D tsx`.
7. Add scripts to the existing package.json (do not overwrite it):
   - `"db:generate": "prisma7 generate"`
   - `"db:migrate": "prisma7 migrate dev"`
   - `"db:status": "prisma7 migrate status"`
   - `"db:seed": "tsx scripts/seed.ts"`
   - `"db:studio": "prisma7 studio"`
8. Run `npx prisma7 validate`.
9. If validation succeeds, run `npx prisma7 migrate dev --name init`.
10. Run `npx prisma7 generate`.
11. Run the seed script only after migration and generation: `npm run db:seed`.
12. Run `npm run dev` and test the dashboard.

**Do not run the migration yet until we merge and validate the schema together.** The database is still expected to have no Prisma-managed migrations.

## Design decisions

- A media item can be associated with multiple universes/continuities; canon is not inferred from a title alone.
- Release date and story chronology are different concepts. `MediaRelease` stores territory/platform-specific release events; `TimelineEvent` stores ordered story events.
- Cast credits are independent of character appearances. A person can portray multiple characters, a character can be portrayed by multiple people, and a role can be voice, cameo, archival, or uncredited.
- Personal tracking is per-user and separate from catalogue facts. The schema supports multiple users later, even though the intended initial deployment is private/single-user.
- Factual assertions should be recorded as source claims and verification records. Unknown values remain null/unknown; do not fabricate.
- Recommendations are stored as runs/items/feedback. Initial recommendation logic should be explainable and rule/content-based; no fake collaborative intelligence without data.

## Known next work (not included as finished features)

- Complete cross-continuity catalogue research and reviewed import batches.
- Add authentication / private access control before exposing the deployed archive publicly.
- Add Row Level Security policies or a server-side authorization layer if multi-user access is introduced.
- Build DAL/query services and functional CRUD screens for watch progress, ratings, favourites and collections.
- Build cast/person profile pages and per-episode cast-credit ingestion.
- Add data-provider import adapters with attribution and terms compliance.
- Add tests, CI, database backup/export strategy, and deployment secrets.
