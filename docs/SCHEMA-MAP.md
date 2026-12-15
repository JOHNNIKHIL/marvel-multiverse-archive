# Schema map

| Domain | Models | Purpose |
|---|---|---|
| Identity | `User` | User profile anchor; initially one private user, extensible later |
| Catalogue | `MediaItem`, `MediaExternalId`, `MediaRelease` | Screen production record, provider IDs and territory/platform releases |
| Episodic structure | `Season`, `Episode` | Series season and episode metadata |
| Multiverse | `Universe`, `Continuity`, `MediaUniverseMembership` | Separate universes and sourced continuity memberships |
| Chronology | `Timeline`, `TimelineEvent` | Story chronology independent of real-world release dates |
| Connections | `MediaRelationship` | Prequel, sequel, crossover, spin-off, shared-character and other typed edges |
| People | `Person`, `PersonExternalId`, `Character`, `CharacterAlias` | Real people and fictional characters remain separate entities |
| Credits | `CastCredit`, `CharacterAppearance`, `CrewCredit` | Person-to-production credit, character appearances, crew credits |
| Personal tracking | `UserMediaState`, `WatchSession`, `EpisodeProgress` | Status, ratings, reviews, sessions, rewatches and episode completion |
| Favourites | `UserMediaFavourite`, `UserPersonFavourite`, `UserCharacterFavourite`, `UserUniverseFavourite` | Type-safe favourites |
| Collections | `UserCollection`, `CollectionMediaItem` | User-created lists of productions |
| Discovery | `MediaTag`, `MediaTagAssignment`, `UserPreference` | Genre/theme tags and preference storage |
| Recommendations | `RecommendationRun`, `RecommendationItem`, `RecommendationFeedback` | Explainable recommendation history and feedback |
| Provenance | `Source`, `SourceClaim`, `VerificationRecord`, `DataChangeLog` | Source provenance, verification state and audit trail |

## Key modelling distinctions

- `MediaItem` is the production-level record; a season and episode are separate entities.
- `Person` is a real-world person; `Character` is the fictional role. Do not merge them.
- `CastCredit` connects a person and a production, optionally to a character. `CharacterAppearance` records a character's appearance in a production or episode. This handles multiple actors portraying one character and one actor portraying multiple characters.
- `MediaUniverseMembership` is a join table because productions may connect to more than one universe and continuity. The continuity status is not a boolean.
- `MediaRelease` records real-world release events by territory/platform. `TimelineEvent` records story chronology. Do not use one for the other.
- `UserMediaState` is the current state for a user/production. `WatchSession` is the event history. This preserves rewatches and viewing sessions.
- `EpisodeProgress` tracks episodes independently from a series-level state.
- `SourceClaim` stores what a source actually supports; `VerificationRecord` preserves later review events.

## Current design boundary

This foundation intentionally avoids an overloaded generic polymorphic foreign key for favourites/collections. Each favourite type has a real foreign key. Collections currently contain media items; a future extension can add collection-person and collection-character join tables if needed.
