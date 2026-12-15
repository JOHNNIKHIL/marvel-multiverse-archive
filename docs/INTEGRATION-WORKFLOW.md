# Step-by-step integration and validation

## Before merging
- Commit or copy your current project.
- Confirm you are at the project root (`D:\Projects\marvel-multiverse-archive`).
- Keep your existing `.env` file; never copy credentials from an archive.
- The included files assume root-level `app/` and the `@/*` alias at the project root, as shown in your VS Code screenshot.

## Merge
Extract the ZIP into the existing project root and merge folders. Review file replacement prompts. The intended replacements are:
- `prisma/schema.prisma`
- `prisma7.config.ts`
- `app/page.tsx`
- `app/layout.tsx`
- `app/globals.css`

New files/folders:
- `lib/prisma.ts`
- `generated/` (created later by Prisma; not included)
- `scripts/seed.ts`
- `data/mcu-feature-films.json`
- `docs/`

## Update existing package.json without replacing it

Prisma 7.10.1 requires ESM. Check whether `"type": "module"` already exists. If not, add it:
```powershell
npm pkg set type=module
```

Install the TypeScript runner for the seed:
```powershell
npm install -D tsx
```

Add scripts:
```powershell
npm pkg set "scripts.db:validate=prisma7 validate"
npm pkg set "scripts.db:generate=prisma7 generate"
npm pkg set "scripts.db:status=prisma7 migrate status"
npm pkg set "scripts.db:migrate=prisma7 migrate dev"
npm pkg set "scripts.db:seed=tsx scripts/seed.ts"
npm pkg set "scripts.db:studio=prisma7 studio"
```

## Validate in this exact order

1. `npx prisma7 validate`
2. If validation passes: `npx prisma7 migrate status`
3. Only after reviewing the schema and confirming it is correct: `npx prisma7 migrate dev --name init`
4. `npx prisma7 generate`
5. `npm run db:seed`
6. `npm run dev`

Do not run `db push` as a shortcut; use a checked-in migration for reproducibility.

## Deployment variables

In Vercel Project Settings → Environment Variables, add:
- `DATABASE_URL` (runtime transaction pooler)
- `DIRECT_URL` (migration/session pooler)

Do not prefix either with `NEXT_PUBLIC_`. Redeploy after setting environment variables. Do not expose the Prisma client or database connection string in client-side code.

## Important privacy / authentication checkpoint

This is intended to be a private single-user archive. The included dashboard is a visual shell, not an authentication boundary. Before sharing the Vercel URL or putting personal tracking data into it, add authentication and enforce authorization in server-side data access. A hidden link is not access control.
