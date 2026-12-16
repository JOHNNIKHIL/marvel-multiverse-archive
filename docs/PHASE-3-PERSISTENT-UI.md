# MMA Phase 3 — Persistent archive workspace

This patch adds a database-backed workspace at `/archive` and fixes the Cache Components route-segment configuration conflict.

## Included

- Removes `runtime = "nodejs"` and `dynamic = "force-dynamic"` exports from the five archive API route files. Route handlers use Next.js's Node.js runtime by default; request/database-backed handlers do not need `force-dynamic`.
- Adds `app/archive/page.tsx`, a persistent archive workspace that consumes the existing API.
- Supports catalogue search and filters by viewing status and media type.
- Supports viewing status, favourites, 0–10 personal ratings, reviews and private notes.
- Supports logging viewing sessions and browsing recent sessions.
- Supports creating collections, adding productions and removing productions.
- Displays database-backed tracking statistics.
- Supports marking individual episodes watched when a production has seasons/episodes in the database.
- Excludes the generated Modernize runtime hooks from ESLint so their four unused-variable warnings do not pollute application lint output.

## Apply

1. Unzip into the repository root and merge/overwrite the included files.
2. Run the route-config patch script once:
   ```powershell
   node scripts/patch-cache-components.mjs
   ```
3. Run:
   ```powershell
   npx prisma7 generate
   npm run lint
   npm run build
   ```
4. Start the application and visit:
   `http://localhost:3000/archive`

The script removes only the exact route export lines reported by Next.js. It leaves the handlers and imports untouched.

## Catalogue data requirement

The `/archive` workspace reads `MediaItem` records from PostgreSQL through `/api/archive`. It does not automatically copy the 36 browser-side starter records into Supabase. If the database is empty, the page shows an explicit empty-catalogue message. Seed/import the catalogue into `MediaItem` before expecting database-backed tracking to work.

## Existing localStorage data

The existing command-centre homepage continues to use its browser-local tracking state. This patch does not delete or migrate it. Treat the new `/archive` workspace as the database-backed phase; a one-time import/migration can be added after validating the database catalogue and field mapping.

## No-auth warning

No authentication is added, in accordance with the project decision. The single owner UUID is shared by every visitor who can reach these endpoints. Do not expose this deployment publicly without a hosting/network access restriction.

## Validation

The patch is based on repository source retrieved from the `master` branch. It has not been run against the user's local `node_modules`, Windows environment, or live Supabase database. Run the commands above and share the first failing output for a targeted correction.
