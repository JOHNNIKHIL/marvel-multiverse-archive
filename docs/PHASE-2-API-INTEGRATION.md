# MMA Phase 2 — Persistent archive API

This patch adds a server-side API foundation using the Prisma models already present in `prisma/schema.prisma`. It does not add authentication, change the schema, run migrations, alter the existing dashboard, or seed new catalogue records.

## Included endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/archive` | Catalogue, owner tracking, recent sessions and dashboard statistics |
| PATCH | `/api/archive` | Update viewing status, rating, review, private notes and favourite state |
| POST | `/api/archive/sessions` | Record an individual viewing session |
| PATCH | `/api/archive/episodes` | Record episode watched state, rating and notes |
| GET | `/api/archive/collections` | List personal collections and their entries |
| POST | `/api/archive/collections` | Create a collection |
| POST | `/api/archive/collections/items` | Add a production to a collection |
| DELETE | `/api/archive/collections/items?collectionId=...&slug=...` | Remove a production from a collection |

## Integration

1. Merge the ZIP contents into the repository root.
2. Keep your existing `.env` file private and unchanged.
3. Confirm `DATABASE_URL` is configured for the runtime connection.
4. Run `npx prisma7 generate` so the generated client matches the checked-in schema.
5. Run `npm run lint` and `npm run build`.
6. Start the app and test the endpoints below.
7. Do not run a migration for this patch: it reuses existing schema models.

## API examples

Load archive:

```bash
curl http://localhost:3000/api/archive
```

Set a production's watch status:

```bash
curl -X PATCH http://localhost:3000/api/archive \
  -H "Content-Type: application/json" \
  -d '{"slug":"iron-man-2008","status":"COMPLETED","rating":9.0,"review":"A favourite.","isFavourite":true}'
```

Log a viewing session:

```bash
curl -X POST http://localhost:3000/api/archive/sessions \
  -H "Content-Type: application/json" \
  -d '{"slug":"iron-man-2008","minutesWatched":126,"sessionType":"FIRST_WATCH"}'
```

Update episode progress:

```bash
curl -X PATCH http://localhost:3000/api/archive/episodes \
  -H "Content-Type: application/json" \
  -d '{"episodeId":"<episode-uuid>","isWatched":true,"rating":8.5}'
```

Create a collection:

```bash
curl -X POST http://localhost:3000/api/archive/collections \
  -H "Content-Type: application/json" \
  -d '{"name":"Favourite Marvel Rewatches","description":"Films I return to."}'
```

## Important no-auth deployment warning

The owner explicitly chose no authentication. These endpoints therefore represent one shared archive owner and are not protected from other visitors. Anyone who can reach a public deployment may be able to read or modify its personal archive through these routes. Keep the deployment private or restrict access at the hosting/network layer before using it with personal data. This patch does not create a false claim of security.

## Owner identity

All personal records are attached to a deterministic owner UUID:

`00000000-0000-4000-8000-000000000616`

The API creates this `User` row on first use. It does not create a login, password, session, or authentication mechanism.

## Existing dashboard

The existing `app/page.tsx` still uses browser `localStorage`. The API is additive and ready for the UI to be connected in a subsequent UI integration pass. Existing local data is not deleted or migrated by this patch. Once the UI is switched to the API, plan and test a one-time import of any browser-local tracking data before removing the old localStorage logic.

## Validation notes

The repository source was retrieved from the `master` branch at commit `aa88f919a301f361480b357cd97ad8251566844c`. This ZIP was assembled as a source patch, but a local Next.js/Prisma build and live database test have not been run in this environment. Run the commands above on your machine and report the first error if anything fails.
