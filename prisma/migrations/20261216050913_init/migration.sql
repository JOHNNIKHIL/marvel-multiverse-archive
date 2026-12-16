-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('MOVIE', 'LIVE_ACTION_SERIES', 'LIMITED_SERIES', 'ANIMATED_SERIES', 'ANIMATED_FILM', 'TV_FILM', 'SPECIAL_PRESENTATION', 'ONE_SHOT', 'SHORT', 'WEB_SERIES', 'DOCUMENTARY', 'OTHER');

-- CreateEnum
CREATE TYPE "MediaStatus" AS ENUM ('RELEASED', 'UPCOMING', 'ANNOUNCED', 'DELAYED', 'CANCELLED', 'UNRELEASED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ProductionStatus" AS ENUM ('IN_DEVELOPMENT', 'PRE_PRODUCTION', 'FILMING', 'POST_PRODUCTION', 'COMPLETED', 'RELEASED', 'ON_HOLD', 'CANCELLED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "UniverseType" AS ENUM ('CINEMATIC_UNIVERSE', 'TELEVISION_UNIVERSE', 'ANIMATION_UNIVERSE', 'FILM_CONTINUITY', 'MULTIVERSE_REALITY', 'SHARED_CONTINUITY', 'STANDALONE', 'OTHER');

-- CreateEnum
CREATE TYPE "ContinuityStatus" AS ENUM ('CONFIRMED', 'LIKELY', 'DISPUTED', 'UNCONFIRMED', 'NON_CANON', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "MembershipType" AS ENUM ('PRIMARY', 'CROSSOVER', 'MULTIVERSE_APPEARANCE', 'FLASHBACK', 'REFERENCE_ONLY', 'UNCERTAIN');

-- CreateEnum
CREATE TYPE "ReleaseType" AS ENUM ('THEATRICAL', 'STREAMING', 'TELEVISION', 'FESTIVAL', 'DIGITAL', 'HOME_VIDEO', 'OTHER');

-- CreateEnum
CREATE TYPE "WatchStatus" AS ENUM ('NOT_STARTED', 'PLAN_TO_WATCH', 'WATCHING', 'COMPLETED', 'ON_HOLD', 'DROPPED', 'REWATCH', 'NOT_INTERESTED');

-- CreateEnum
CREATE TYPE "CreditType" AS ENUM ('CAST', 'VOICE', 'MOTION_CAPTURE', 'ARCHIVAL', 'CAMEO', 'UNRECOGNIZED');

-- CreateEnum
CREATE TYPE "BillingType" AS ENUM ('LEAD', 'SUPPORTING', 'GUEST', 'CAMEO', 'UN_CREDITED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "CrewDepartment" AS ENUM ('DIRECTING', 'WRITING', 'PRODUCTION', 'CINEMATOGRAPHY', 'EDITING', 'MUSIC', 'ART', 'COSTUME', 'SOUND', 'VISUAL_EFFECTS', 'STUNTS', 'OTHER');

-- CreateEnum
CREATE TYPE "AppearanceType" AS ENUM ('ON_SCREEN', 'VOICE_ONLY', 'ARCHIVAL_FOOTAGE', 'MENTIONED', 'PHOTO_OR_RECORDING', 'DREAM_OR_VISION', 'OTHER');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('OFFICIAL_STUDIO', 'OFFICIAL_STREAMER', 'OFFICIAL_PRESS_RELEASE', 'INTERVIEW', 'INDUSTRY_PUBLICATION', 'DATABASE', 'NEWS', 'BOOK', 'FAN_REFERENCE', 'OTHER');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'CONFLICTING', 'REJECTED', 'OUTDATED');

-- CreateEnum
CREATE TYPE "ClaimType" AS ENUM ('RELEASE_DATE', 'PRODUCTION_STATUS', 'CAST_CREDIT', 'CHARACTER_IDENTITY', 'CONTINUITY', 'UNIVERSE_MEMBERSHIP', 'SYNOPSIS', 'RUNTIME', 'CREW_CREDIT', 'OTHER');

-- CreateEnum
CREATE TYPE "TagCategory" AS ENUM ('GENRE', 'THEME', 'TONE', 'CHARACTER', 'STORY_ELEMENT', 'ERA', 'AUDIENCE', 'OTHER');

-- CreateEnum
CREATE TYPE "CollectionVisibility" AS ENUM ('PRIVATE', 'UNLISTED', 'PUBLIC');

-- CreateEnum
CREATE TYPE "RecommendationFeedbackType" AS ENUM ('LIKE', 'DISLIKE', 'ALREADY_WATCHED', 'NOT_RELEVANT', 'SAVE_FOR_LATER');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "authSubject" TEXT,
    "email" TEXT,
    "displayName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_items" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "originalTitle" TEXT,
    "sortTitle" TEXT,
    "synopsis" TEXT,
    "mediaType" "MediaType" NOT NULL,
    "status" "MediaStatus" NOT NULL DEFAULT 'UNKNOWN',
    "productionStatus" "ProductionStatus" NOT NULL DEFAULT 'UNKNOWN',
    "releaseYear" INTEGER,
    "firstReleaseDate" DATE,
    "lastReleaseDate" DATE,
    "announcedDate" DATE,
    "expectedReleaseDate" DATE,
    "runtimeMinutes" INTEGER,
    "originalLanguage" TEXT,
    "countryOfOrigin" TEXT,
    "officialWebsite" TEXT,
    "posterUrl" TEXT,
    "backdropUrl" TEXT,
    "trailerUrl" TEXT,
    "contentRating" TEXT,
    "isMarvelProduced" BOOLEAN NOT NULL DEFAULT false,
    "isMarvelBased" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "catalogueNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_external_ids" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "externalUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_external_ids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_releases" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "releaseType" "ReleaseType" NOT NULL,
    "countryCode" TEXT,
    "releaseDate" DATE,
    "platform" TEXT,
    "regionNotes" TEXT,
    "sourceId" UUID,

    CONSTRAINT "media_releases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seasons" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "seasonNumber" INTEGER NOT NULL,
    "title" TEXT,
    "synopsis" TEXT,
    "releaseDate" DATE,
    "episodeCount" INTEGER,

    CONSTRAINT "seasons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episodes" (
    "id" UUID NOT NULL,
    "seasonId" UUID NOT NULL,
    "episodeNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "synopsis" TEXT,
    "releaseDate" DATE,
    "runtimeMinutes" INTEGER,
    "stillUrl" TEXT,

    CONSTRAINT "episodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "universes" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT,
    "description" TEXT,
    "universeType" "UniverseType" NOT NULL DEFAULT 'OTHER',
    "parentUniverseId" UUID,
    "isOfficial" BOOLEAN NOT NULL DEFAULT false,
    "sourceNotes" TEXT,

    CONSTRAINT "universes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "continuities" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "ContinuityStatus" NOT NULL DEFAULT 'UNKNOWN',
    "sourceNotes" TEXT,

    CONSTRAINT "continuities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_universe_memberships" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "universeId" UUID NOT NULL,
    "continuityId" UUID,
    "membershipType" "MembershipType" NOT NULL DEFAULT 'PRIMARY',
    "continuityStatus" "ContinuityStatus" NOT NULL DEFAULT 'UNKNOWN',
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,

    CONSTRAINT "media_universe_memberships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timelines" (
    "id" UUID NOT NULL,
    "universeId" UUID,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "timelineType" TEXT,

    CONSTRAINT "timelines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timeline_events" (
    "id" UUID NOT NULL,
    "timelineId" UUID NOT NULL,
    "mediaItemId" UUID,
    "eventTitle" TEXT NOT NULL,
    "eventDescription" TEXT,
    "storyStart" TEXT,
    "storyEnd" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "datePrecision" TEXT,
    "notes" TEXT,

    CONSTRAINT "timeline_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_relationships" (
    "id" UUID NOT NULL,
    "sourceMediaId" UUID NOT NULL,
    "targetMediaId" UUID NOT NULL,
    "relationship" TEXT NOT NULL,
    "description" TEXT,
    "confidence" DOUBLE PRECISION,
    "sourceId" UUID,

    CONSTRAINT "media_relationships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "people" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "sortName" TEXT,
    "biography" TEXT,
    "birthDate" DATE,
    "deathDate" DATE,
    "nationality" TEXT,
    "profileImageUrl" TEXT,
    "officialWebsite" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "people_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "person_external_ids" (
    "id" UUID NOT NULL,
    "personId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "externalUrl" TEXT,

    CONSTRAINT "person_external_ids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "characters" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "species" TEXT,
    "firstAppearance" TEXT,
    "imageUrl" TEXT,

    CONSTRAINT "characters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "character_aliases" (
    "id" UUID NOT NULL,
    "characterId" UUID NOT NULL,
    "alias" TEXT NOT NULL,
    "context" TEXT,

    CONSTRAINT "character_aliases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cast_credits" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "personId" UUID NOT NULL,
    "characterId" UUID,
    "characterNameAsCredited" TEXT,
    "creditType" "CreditType" NOT NULL DEFAULT 'CAST',
    "billingType" "BillingType" NOT NULL DEFAULT 'UNKNOWN',
    "billingOrder" INTEGER,
    "isVoiceRole" BOOLEAN NOT NULL DEFAULT false,
    "isUncredited" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,

    CONSTRAINT "cast_credits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "character_appearances" (
    "id" UUID NOT NULL,
    "characterId" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "episodeId" UUID,
    "appearanceType" "AppearanceType" NOT NULL DEFAULT 'ON_SCREEN',
    "notes" TEXT,

    CONSTRAINT "character_appearances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crew_credits" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "personId" UUID NOT NULL,
    "department" "CrewDepartment" NOT NULL DEFAULT 'OTHER',
    "jobTitle" TEXT NOT NULL,
    "isKeyCrew" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,

    CONSTRAINT "crew_credits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_media_states" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "status" "WatchStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "lastWatchedAt" TIMESTAMP(3),
    "personalRating" DECIMAL(3,1),
    "review" TEXT,
    "privateNotes" TEXT,
    "rewatchCount" INTEGER NOT NULL DEFAULT 0,
    "isFavourite" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_media_states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "watch_sessions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "episodeId" UUID,
    "userMediaStateId" UUID,
    "watchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "minutesWatched" INTEGER,
    "sessionType" TEXT,
    "notes" TEXT,

    CONSTRAINT "watch_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episode_progress" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "episodeId" UUID NOT NULL,
    "isWatched" BOOLEAN NOT NULL DEFAULT false,
    "watchedAt" TIMESTAMP(3),
    "rating" DECIMAL(3,1),
    "notes" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "episode_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_media_favourites" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_media_favourites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_person_favourites" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "personId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_person_favourites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_character_favourites" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "characterId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_character_favourites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_universe_favourites" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "universeId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_universe_favourites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_collections" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "visibility" "CollectionVisibility" NOT NULL DEFAULT 'PRIVATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_media_items" (
    "id" UUID NOT NULL,
    "collectionId" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "note" TEXT,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "collection_media_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_tags" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "TagCategory" NOT NULL DEFAULT 'OTHER',
    "description" TEXT,

    CONSTRAINT "media_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_tag_assignments" (
    "id" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "tagId" UUID NOT NULL,
    "confidence" DOUBLE PRECISION,
    "sourceId" UUID,

    CONSTRAINT "media_tag_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendation_runs" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "algorithm" TEXT NOT NULL,
    "version" TEXT,
    "context" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendation_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendation_items" (
    "id" UUID NOT NULL,
    "recommendationRunId" UUID NOT NULL,
    "mediaItemId" UUID NOT NULL,
    "rank" INTEGER NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "explanation" TEXT,

    CONSTRAINT "recommendation_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendation_feedback" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "recommendationItemId" UUID NOT NULL,
    "feedback" "RecommendationFeedbackType" NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendation_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sources" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL DEFAULT 'OTHER',
    "url" TEXT NOT NULL,
    "publisher" TEXT,
    "publishedAt" DATE,
    "accessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reliabilityNote" TEXT,

    CONSTRAINT "sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "source_claims" (
    "id" UUID NOT NULL,
    "sourceId" UUID NOT NULL,
    "mediaItemId" UUID,
    "personId" UUID,
    "characterId" UUID,
    "claimType" "ClaimType" NOT NULL DEFAULT 'OTHER',
    "claimText" TEXT NOT NULL,
    "verification" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "confidence" DOUBLE PRECISION,
    "checkedAt" TIMESTAMP(3),
    "reviewerNotes" TEXT,

    CONSTRAINT "source_claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_records" (
    "id" UUID NOT NULL,
    "sourceClaimId" UUID NOT NULL,
    "status" "VerificationStatus" NOT NULL,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkedBy" TEXT,
    "notes" TEXT,

    CONSTRAINT "verification_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_change_log" (
    "id" UUID NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "changedBy" TEXT,
    "changeSet" JSONB,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "data_change_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_authSubject_key" ON "users"("authSubject");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "media_items_slug_key" ON "media_items"("slug");

-- CreateIndex
CREATE INDEX "media_items_mediaType_status_idx" ON "media_items"("mediaType", "status");

-- CreateIndex
CREATE INDEX "media_items_releaseYear_idx" ON "media_items"("releaseYear");

-- CreateIndex
CREATE INDEX "media_items_title_idx" ON "media_items"("title");

-- CreateIndex
CREATE INDEX "media_external_ids_mediaItemId_idx" ON "media_external_ids"("mediaItemId");

-- CreateIndex
CREATE UNIQUE INDEX "media_external_ids_provider_externalId_key" ON "media_external_ids"("provider", "externalId");

-- CreateIndex
CREATE INDEX "media_releases_mediaItemId_releaseDate_idx" ON "media_releases"("mediaItemId", "releaseDate");

-- CreateIndex
CREATE UNIQUE INDEX "seasons_mediaItemId_seasonNumber_key" ON "seasons"("mediaItemId", "seasonNumber");

-- CreateIndex
CREATE INDEX "episodes_releaseDate_idx" ON "episodes"("releaseDate");

-- CreateIndex
CREATE UNIQUE INDEX "episodes_seasonId_episodeNumber_key" ON "episodes"("seasonId", "episodeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "universes_slug_key" ON "universes"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "continuities_slug_key" ON "continuities"("slug");

-- CreateIndex
CREATE INDEX "media_universe_memberships_universeId_isPrimary_idx" ON "media_universe_memberships"("universeId", "isPrimary");

-- CreateIndex
CREATE UNIQUE INDEX "media_universe_memberships_mediaItemId_universeId_membershi_key" ON "media_universe_memberships"("mediaItemId", "universeId", "membershipType");

-- CreateIndex
CREATE UNIQUE INDEX "timelines_slug_key" ON "timelines"("slug");

-- CreateIndex
CREATE INDEX "timeline_events_timelineId_sortOrder_idx" ON "timeline_events"("timelineId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "media_relationships_sourceMediaId_targetMediaId_relationshi_key" ON "media_relationships"("sourceMediaId", "targetMediaId", "relationship");

-- CreateIndex
CREATE UNIQUE INDEX "people_slug_key" ON "people"("slug");

-- CreateIndex
CREATE INDEX "people_fullName_idx" ON "people"("fullName");

-- CreateIndex
CREATE UNIQUE INDEX "person_external_ids_provider_externalId_key" ON "person_external_ids"("provider", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "characters_slug_key" ON "characters"("slug");

-- CreateIndex
CREATE INDEX "characters_name_idx" ON "characters"("name");

-- CreateIndex
CREATE UNIQUE INDEX "character_aliases_characterId_alias_key" ON "character_aliases"("characterId", "alias");

-- CreateIndex
CREATE INDEX "cast_credits_mediaItemId_billingOrder_idx" ON "cast_credits"("mediaItemId", "billingOrder");

-- CreateIndex
CREATE INDEX "cast_credits_personId_idx" ON "cast_credits"("personId");

-- CreateIndex
CREATE INDEX "cast_credits_characterId_idx" ON "cast_credits"("characterId");

-- CreateIndex
CREATE INDEX "character_appearances_characterId_mediaItemId_idx" ON "character_appearances"("characterId", "mediaItemId");

-- CreateIndex
CREATE INDEX "crew_credits_mediaItemId_department_idx" ON "crew_credits"("mediaItemId", "department");

-- CreateIndex
CREATE INDEX "crew_credits_personId_idx" ON "crew_credits"("personId");

-- CreateIndex
CREATE INDEX "user_media_states_userId_status_idx" ON "user_media_states"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "user_media_states_userId_mediaItemId_key" ON "user_media_states"("userId", "mediaItemId");

-- CreateIndex
CREATE INDEX "watch_sessions_userId_watchedAt_idx" ON "watch_sessions"("userId", "watchedAt");

-- CreateIndex
CREATE INDEX "watch_sessions_mediaItemId_watchedAt_idx" ON "watch_sessions"("mediaItemId", "watchedAt");

-- CreateIndex
CREATE INDEX "episode_progress_userId_isWatched_idx" ON "episode_progress"("userId", "isWatched");

-- CreateIndex
CREATE UNIQUE INDEX "episode_progress_userId_episodeId_key" ON "episode_progress"("userId", "episodeId");

-- CreateIndex
CREATE UNIQUE INDEX "user_media_favourites_userId_mediaItemId_key" ON "user_media_favourites"("userId", "mediaItemId");

-- CreateIndex
CREATE UNIQUE INDEX "user_person_favourites_userId_personId_key" ON "user_person_favourites"("userId", "personId");

-- CreateIndex
CREATE UNIQUE INDEX "user_character_favourites_userId_characterId_key" ON "user_character_favourites"("userId", "characterId");

-- CreateIndex
CREATE UNIQUE INDEX "user_universe_favourites_userId_universeId_key" ON "user_universe_favourites"("userId", "universeId");

-- CreateIndex
CREATE UNIQUE INDEX "user_collections_userId_slug_key" ON "user_collections"("userId", "slug");

-- CreateIndex
CREATE INDEX "collection_media_items_collectionId_sortOrder_idx" ON "collection_media_items"("collectionId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "collection_media_items_collectionId_mediaItemId_key" ON "collection_media_items"("collectionId", "mediaItemId");

-- CreateIndex
CREATE UNIQUE INDEX "media_tags_slug_key" ON "media_tags"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "media_tag_assignments_mediaItemId_tagId_key" ON "media_tag_assignments"("mediaItemId", "tagId");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_userId_key_key" ON "user_preferences"("userId", "key");

-- CreateIndex
CREATE INDEX "recommendation_runs_userId_createdAt_idx" ON "recommendation_runs"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_items_recommendationRunId_mediaItemId_key" ON "recommendation_items"("recommendationRunId", "mediaItemId");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_items_recommendationRunId_rank_key" ON "recommendation_items"("recommendationRunId", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_feedback_userId_recommendationItemId_key" ON "recommendation_feedback"("userId", "recommendationItemId");

-- CreateIndex
CREATE UNIQUE INDEX "sources_url_key" ON "sources"("url");

-- CreateIndex
CREATE INDEX "sources_sourceType_idx" ON "sources"("sourceType");

-- CreateIndex
CREATE INDEX "source_claims_verification_claimType_idx" ON "source_claims"("verification", "claimType");

-- CreateIndex
CREATE UNIQUE INDEX "source_claims_sourceId_mediaItemId_claimType_key" ON "source_claims"("sourceId", "mediaItemId", "claimType");

-- CreateIndex
CREATE INDEX "verification_records_sourceClaimId_checkedAt_idx" ON "verification_records"("sourceClaimId", "checkedAt");

-- CreateIndex
CREATE INDEX "data_change_log_entityType_entityId_createdAt_idx" ON "data_change_log"("entityType", "entityId", "createdAt");

-- AddForeignKey
ALTER TABLE "media_external_ids" ADD CONSTRAINT "media_external_ids_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_releases" ADD CONSTRAINT "media_releases_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_releases" ADD CONSTRAINT "media_releases_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seasons" ADD CONSTRAINT "seasons_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episodes" ADD CONSTRAINT "episodes_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "seasons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "universes" ADD CONSTRAINT "universes_parentUniverseId_fkey" FOREIGN KEY ("parentUniverseId") REFERENCES "universes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_universe_memberships" ADD CONSTRAINT "media_universe_memberships_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_universe_memberships" ADD CONSTRAINT "media_universe_memberships_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_universe_memberships" ADD CONSTRAINT "media_universe_memberships_continuityId_fkey" FOREIGN KEY ("continuityId") REFERENCES "continuities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timelines" ADD CONSTRAINT "timelines_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_timelineId_fkey" FOREIGN KEY ("timelineId") REFERENCES "timelines"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_relationships" ADD CONSTRAINT "media_relationships_sourceMediaId_fkey" FOREIGN KEY ("sourceMediaId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_relationships" ADD CONSTRAINT "media_relationships_targetMediaId_fkey" FOREIGN KEY ("targetMediaId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_relationships" ADD CONSTRAINT "media_relationships_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "person_external_ids" ADD CONSTRAINT "person_external_ids_personId_fkey" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "character_aliases" ADD CONSTRAINT "character_aliases_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cast_credits" ADD CONSTRAINT "cast_credits_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cast_credits" ADD CONSTRAINT "cast_credits_personId_fkey" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cast_credits" ADD CONSTRAINT "cast_credits_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "character_appearances" ADD CONSTRAINT "character_appearances_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "character_appearances" ADD CONSTRAINT "character_appearances_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "character_appearances" ADD CONSTRAINT "character_appearances_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "episodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crew_credits" ADD CONSTRAINT "crew_credits_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crew_credits" ADD CONSTRAINT "crew_credits_personId_fkey" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_media_states" ADD CONSTRAINT "user_media_states_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_media_states" ADD CONSTRAINT "user_media_states_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watch_sessions" ADD CONSTRAINT "watch_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watch_sessions" ADD CONSTRAINT "watch_sessions_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watch_sessions" ADD CONSTRAINT "watch_sessions_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "episodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watch_sessions" ADD CONSTRAINT "watch_sessions_userMediaStateId_fkey" FOREIGN KEY ("userMediaStateId") REFERENCES "user_media_states"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_progress" ADD CONSTRAINT "episode_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_progress" ADD CONSTRAINT "episode_progress_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "episodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_media_favourites" ADD CONSTRAINT "user_media_favourites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_media_favourites" ADD CONSTRAINT "user_media_favourites_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_person_favourites" ADD CONSTRAINT "user_person_favourites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_person_favourites" ADD CONSTRAINT "user_person_favourites_personId_fkey" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_character_favourites" ADD CONSTRAINT "user_character_favourites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_character_favourites" ADD CONSTRAINT "user_character_favourites_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_universe_favourites" ADD CONSTRAINT "user_universe_favourites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_universe_favourites" ADD CONSTRAINT "user_universe_favourites_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_collections" ADD CONSTRAINT "user_collections_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_media_items" ADD CONSTRAINT "collection_media_items_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "user_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_media_items" ADD CONSTRAINT "collection_media_items_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_tag_assignments" ADD CONSTRAINT "media_tag_assignments_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_tag_assignments" ADD CONSTRAINT "media_tag_assignments_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "media_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_tag_assignments" ADD CONSTRAINT "media_tag_assignments_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_runs" ADD CONSTRAINT "recommendation_runs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_items" ADD CONSTRAINT "recommendation_items_recommendationRunId_fkey" FOREIGN KEY ("recommendationRunId") REFERENCES "recommendation_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_items" ADD CONSTRAINT "recommendation_items_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_feedback" ADD CONSTRAINT "recommendation_feedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_feedback" ADD CONSTRAINT "recommendation_feedback_recommendationItemId_fkey" FOREIGN KEY ("recommendationItemId") REFERENCES "recommendation_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_claims" ADD CONSTRAINT "source_claims_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_claims" ADD CONSTRAINT "source_claims_mediaItemId_fkey" FOREIGN KEY ("mediaItemId") REFERENCES "media_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_claims" ADD CONSTRAINT "source_claims_personId_fkey" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_claims" ADD CONSTRAINT "source_claims_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_records" ADD CONSTRAINT "verification_records_sourceClaimId_fkey" FOREIGN KEY ("sourceClaimId") REFERENCES "source_claims"("id") ON DELETE CASCADE ON UPDATE CASCADE;
