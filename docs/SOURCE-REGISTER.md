# Source register

All URLs below were reviewed for this foundation pack on 15 December 2026. They are research/implementation references, not an endorsement of any third-party data provider.

| Source | Use in project | Notes |
|---|---|---|
| [Prisma ORM 7 PostgreSQL quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql) | Prisma 7.10+ setup, generated config name, driver adapter, custom generator output, migration and generate commands | Primary technical source |
| [Prisma ORM 7 Next.js + Vercel guide](https://www.prisma.io/docs/guides/v7/frameworks/nextjs) | Next.js integration, Prisma singleton, Vercel runtime approach | Version-specific |
| [Prisma ORM 7 PgBouncer guide](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections/pgbouncer) | Pooled runtime vs direct/session migration connection; pooler behavior | Primary technical source |
| [Prisma ORM 7 config reference](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference) | Prisma CLI config and removed datasource.directUrl property | Primary technical source |
| [Supabase: Connect to Postgres with Prisma](https://supabase.com/docs/guides/database/prisma) | Session pooler port 5432, transaction pooler port 6543, custom Prisma DB role, Prisma CLI config | Updated 8 Dec 2026 |
| [Supabase connection pooling and limits](https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits) | Supavisor connection modes and limits | Updated Nov 2026 |
| [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) | Server/client component boundaries | Official Next.js docs |
| [Next.js data security](https://nextjs.org/docs/app/guides/data-security) | Server-only Data Access Layer, auth checks, DTOs | Official Next.js docs |
| [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables) | `.env` and secret exposure rules | Official Next.js docs |
| [Disney+ Marvel release-order guide](https://www.disneyplus.com/explore/articles/marvel-movies-in-order) | Starter MCU film list and official One-Shot / TV / short / special release-order pointers | Revised 25 Nov 2026 |
| [TMDB API getting started](https://developer.themoviedb.org/docs/getting-started) | Movie, TV, actor and image API discovery | Requires API key and agreement to terms |
| [TMDB FAQ and attribution](https://developer.themoviedb.org/docs/faq) | Non-commercial use, attribution and commercial licensing | Read before integrating |
| [TMDB rate limiting](https://developer.themoviedb.org/docs/rate-limiting) | Respect 429 responses and current limits | Limits may change |
| [TVmaze API](https://www.tvmaze.com/api) | Series, episode, season, cast, crew and people data | Review licensing and image terms |
| [Marvel Developer Portal](https://developer.marvel.com/) | Potential comics/character metadata enrichment | Not a complete screen adaptation database |

## Source limitations

- Disney+ watch guides are focused on MCU and their platform catalogue; they are not a complete Marvel screen-adaptation bibliography.
- TMDB and TVmaze are secondary catalogues. Their records can be incomplete, inconsistent, user-contributed or revised.
- Marvel's developer API is not a full film/TV cast database.
- IMDb data usage has its own restrictions and is not bundled in this pack.
- No posters, film stills, logos, or third-party image files are included.
