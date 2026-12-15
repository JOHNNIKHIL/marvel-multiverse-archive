# Research dossier — architecture, catalogue sources and data policy

Research snapshot: **15 December 2026**. This is a practical source review, not a claim that every web page on the internet has been exhaustively inspected.

## 1. Technical architecture findings

### Prisma ORM 7.10+

The installed project uses the Prisma 7.10.1 package family and a `prisma7.config.ts` file. Prisma 7 requires a driver adapter at runtime; the project uses `@prisma/adapter-pg` with `pg`. Prisma 7.10+ recognizes `prisma7.config.ts`. The ESM-first `prisma-client` generator writes generated code to a configured output path, and application imports must point to that generated client.

**Project-specific choice:** this repo's screenshot showed root-level `app/` and no `src/`, so the schema output is `../generated/prisma` relative to `prisma/schema.prisma`, producing `<project-root>/generated/prisma`.

### Supabase connection strategy

Supabase's current Prisma guide distinguishes:
- Session pooler / direct connection (port 5432) for Prisma CLI migrations.
- Transaction pooler (port 6543) for serverless / auto-scaling application traffic.
- For serverless, configure `DIRECT_URL` to the session/direct URL and point Prisma CLI config at `DIRECT_URL`; runtime Prisma Client uses `DATABASE_URL`.
- Supabase's guide currently recommends a custom database role for Prisma and shows `pgbouncer=true` for the transaction-pooler URL. The exact need for the query parameter depends on the pooler version/configuration; follow current provider instructions rather than adding duplicate query parameters blindly.

The user already verified Prisma can resolve the Session Pooler endpoint at `aws-1-eu-west-1.pooler.supabase.com:5432`. The current CLI config deliberately uses `DIRECT_URL`. The runtime adapter uses `DATABASE_URL`.

### Next.js architecture

The starter UI uses the App Router. Keep database access server-only. The provided `lib/prisma.ts` is a server-only module and uses a singleton Prisma Client to avoid opening a new pool on every development hot reload. Do not import it from Client Components. As the application grows, put query/authorization logic behind a server-only Data Access Layer and return minimal DTOs to the UI.

## 2. Catalogue source strategy

Marvel screen adaptations are not one single canon catalogue. The archive should treat:
- Marvel Studios MCU productions;
- Fox-era X-Men and Fantastic Four continuities;
- Sony Spider-Man films and related productions;
- earlier Marvel character films (Blade, Punisher, Ghost Rider, etc.);
- Marvel Television productions;
- animation, anime, TV movies, specials, shorts and One-Shots;
- cancelled, delayed, announced and unreleased projects

as distinct research territories. Universe membership and continuity status must be stored as explicit, sourced relationships—not inferred solely from a character appearing in a title or from a marketing label.

### Source hierarchy

1. **Primary/official:** Marvel.com, Marvel Studios / Disney+ official watch guides, official studio press releases, official distributor/network/streamer pages, official production announcements and credits.
2. **Industry reporting:** Variety, The Hollywood Reporter, Deadline, trade interviews and production announcements. Use these for development status and changes, and record the publication date.
3. **Structured catalogues:** TMDB, TVmaze and IMDb datasets can help discover records, external IDs, episodes and credits. Treat them as secondary data providers, not canon authorities.
4. **Reference / community sources:** fan wikis and community databases can reveal candidate records, aliases and disputed interpretations. Do not mark a fact verified from a fan wiki alone.

## 3. Data provider evaluation

### Disney+ / Marvel official pages
Useful for official MCU release-order lists, official titles, studio branding and selected synopsis/cast details. The Disney+ guide reviewed for this pack includes 36 MCU feature-film entries, with the latest announced titles in Phase Six, and separately lists One-Shots, shows, shorts and special presentations. It is not a complete guide to every Marvel adaptation across all studios and eras.

### TMDB API
TMDB provides movie, TV, person and image API methods. API access requires an API key and acceptance of its terms. Its FAQ states that free API use is for non-commercial purposes with attribution, including use of its logo and a prescribed notice in an About/Credits section. Commercial use requires a separate licence. Do not bulk copy TMDB data or images into a public/commercial service without reviewing the applicable terms.

### TVmaze API
TVmaze provides a public JSON API with show search, show metadata, episodes, seasons, main cast, crew, guest cast, people and credits. It can be useful for series/episode enrichment, but it does not establish Marvel canon or guarantee coverage of every historic/short-form production. Review its licensing and image rules before using its content in a deployed archive.

### Marvel Developer API
The Marvel Developer API is primarily a Marvel comics/characters/stories/creators data interface. It should not be treated as a complete screen adaptation filmography or authoritative screen-cast database. It can be a future enrichment source for comic character metadata if terms and attribution are followed.

### IMDb datasets
IMDb's downloadable non-commercial datasets may help cross-check titles and principal credits. They are not a substitute for primary verification and their use is subject to IMDb's dataset terms. Avoid treating an IMDb principal cast row as proof of an uncredited cameo or a specific character portrayal.

## 4. Starter data actually included

`data/mcu-feature-films.json` contains the 36 feature-film entries in the Disney+ guide's MCU release-order list:
- 34 entries listed as released through 2025;
- *Avengers: Doomsday* (2026) listed as upcoming;
- *Avengers: Secret Wars* (2027) listed as announced.

The source page was revised 25 November 2026 and accessed 15 December 2026. The import records release **year**, not exact day/month. It intentionally does not invent exact release dates, runtime, cast, character appearances, episode counts, or poster images. The seed writes a source record and a claim for each title.

**Important:** this is an initial validated slice, not the full Marvel screen-adaptation archive requested as the long-term target. It does not seed the other studio continuities or historical television/animation. Those need additional source-by-source research and review batches.

## 5. Data quality rules

- Unknown values remain `null` or `UNKNOWN`; do not fill gaps with guesses.
- Keep `releaseYear` separate from exact `firstReleaseDate`.
- Keep release chronology separate from in-universe timeline events.
- A production can be related to more than one universe/continuity; represent each membership separately.
- Distinguish a person's cast credit from a character's appearance. A person may portray multiple characters; a character may be portrayed by multiple actors; voice, cameo, archival, motion-capture and uncredited roles need explicit distinctions.
- For series, record cast at series level and guest appearances at episode level when verified.
- Keep source URL, publisher, source type, access date and verification status with claims.
- A canon claim can be confirmed, likely, disputed, unconfirmed or non-canon; do not collapse these into a boolean.
- Preserve historic title aliases and release differences by territory when sources support them.
- Never hotlink copyrighted poster/backdrop images from random sites. Prefer provider-approved image URLs and follow each provider's terms.
- Recheck upcoming/cancelled/development-status claims periodically; these change.

## 6. Suggested future import workstreams

1. MCU live-action series, specials, shorts and One-Shots (official Disney+/Marvel lists plus episode-level TVmaze/TMDB cross-checks).
2. Fox X-Men / Fantastic Four film and TV continuity, including crossover/canon caveats.
3. Sony Spider-Man-related screen productions, including animated Spider-Verse and legacy television.
4. Pre-MCU character adaptations: Blade, Punisher, Ghost Rider, Howard the Duck, Man-Thing, Nick Fury, Generation X, etc.
5. Marvel Television / Netflix / ABC / Hulu / Freeform catalogue.
6. Animated series, animated films, anime, TV movies and web shorts.
7. Cancelled, delayed, unreleased and abandoned productions, supported by dated trade reporting or official statements.
8. Full cast/crew and character-credit enrichment, then quality assurance and duplicate resolution.

Each workstream should produce an import file plus a source manifest and a list of unresolved conflicts before the data is inserted.
