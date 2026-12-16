import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * MMA single-owner archive API.
 *
 * There is intentionally no authentication layer, per the project owner's
 * decision. A stable owner row is used to attach personal tracking records.
 * Do not expose this write API on a public deployment without an access
 * restriction at the hosting/network layer.
 */
const OWNER_ID = "00000000-0000-4000-8000-000000000616";

async function getOwner() {
  return prisma.user.upsert({
    where: { id: OWNER_ID },
    create: { id: OWNER_ID, displayName: "Archive Owner" },
    update: {},
  });
}

const allowedStatuses = new Set([
  "NOT_STARTED",
  "PLAN_TO_WATCH",
  "WATCHING",
  "COMPLETED",
  "ON_HOLD",
  "DROPPED",
  "REWATCH",
  "NOT_INTERESTED",
]);

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const owner = await getOwner();
    const search = request.nextUrl.searchParams;
    const type = search.get("type");
    const status = search.get("status");
    const q = search.get("q")?.trim();

    const mediaItems = await prisma.mediaItem.findMany({
      where: {
        ...(type ? { mediaType: type as never } : {}),
        ...(q ? { OR: [
          { title: { contains: q, mode: "insensitive" } },
          { originalTitle: { contains: q, mode: "insensitive" } },
          { slug: { contains: q, mode: "insensitive" } },
        ] } : {}),
        ...(status ? { userStates: { some: { userId: owner.id, status: status as never } } } : {}),
      },
      orderBy: [{ releaseYear: "asc" }, { sortTitle: "asc" }, { title: "asc" }],
      include: {
        userStates: { where: { userId: owner.id }, take: 1 },
        favourites: { where: { userId: owner.id }, take: 1 },
        seasons: {
          orderBy: { seasonNumber: "asc" },
          include: {
            episodes: {
              orderBy: { episodeNumber: "asc" },
              include: { progress: { where: { userId: owner.id }, take: 1 } },
            },
          },
        },
      },
    });

    const [states, sessions, favouriteCount, completedCount, watchingCount, plannedCount] =
      await Promise.all([
        prisma.userMediaState.findMany({
          where: { userId: owner.id },
          include: { mediaItem: { select: { id: true, slug: true, title: true, mediaType: true, releaseYear: true } } },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.watchSession.findMany({
          where: { userId: owner.id },
          include: {
            mediaItem: { select: { id: true, title: true, slug: true } },
            episode: { select: { id: true, title: true, episodeNumber: true } },
          },
          orderBy: { watchedAt: "desc" },
          take: 25,
        }),
        prisma.userMediaFavourite.count({ where: { userId: owner.id } }),
        prisma.userMediaState.count({ where: { userId: owner.id, status: "COMPLETED" } }),
        prisma.userMediaState.count({ where: { userId: owner.id, status: "WATCHING" } }),
        prisma.userMediaState.count({ where: { userId: owner.id, status: "PLAN_TO_WATCH" } }),
      ]);

    return NextResponse.json({
      owner: { id: owner.id, displayName: owner.displayName },
      catalogue: mediaItems,
      tracking: states,
      recentSessions: sessions,
      statistics: {
        catalogueCount: await prisma.mediaItem.count(),
        trackedCount: states.length,
        completedCount,
        watchingCount,
        plannedCount,
        favouriteCount,
        totalSessions: await prisma.watchSession.count({ where: { userId: owner.id } }),
        totalMinutes: await prisma.watchSession.aggregate({
          where: { userId: owner.id },
          _sum: { minutesWatched: true },
        }).then((result) => result._sum.minutesWatched ?? 0),
      },
    });
  } catch (error) {
    console.error("[MMA] GET /api/archive failed", error);
    return jsonError("Unable to load the archive. Check the server database configuration.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return jsonError("A JSON object is required.");
    const data = body as Record<string, unknown>;
    const slug = typeof data.slug === "string" ? data.slug.trim() : "";
    if (!slug) return jsonError("A production slug is required.");

    const owner = await getOwner();
    const media = await prisma.mediaItem.findUnique({ where: { slug }, select: { id: true } });
    if (!media) return jsonError("The requested production was not found.", 404);

    const update: {
      status?: "NOT_STARTED" | "PLAN_TO_WATCH" | "WATCHING" | "COMPLETED" | "ON_HOLD" | "DROPPED" | "REWATCH" | "NOT_INTERESTED";
      startedAt?: Date;
      completedAt?: Date;
      lastWatchedAt?: Date;
      rewatchCount?: { increment: number };
      personalRating?: number | null;
      review?: string | null;
      privateNotes?: string | null;
      isFavourite?: boolean;
    } = {};
    const create: {
      status?: "NOT_STARTED" | "PLAN_TO_WATCH" | "WATCHING" | "COMPLETED" | "ON_HOLD" | "DROPPED" | "REWATCH" | "NOT_INTERESTED";
      startedAt?: Date;
      completedAt?: Date;
      lastWatchedAt?: Date;
      rewatchCount?: number;
      personalRating?: number | null;
      review?: string | null;
      privateNotes?: string | null;
      isFavourite?: boolean;
    } = {};

    if (typeof data.status === "string") {
      if (!allowedStatuses.has(data.status)) return jsonError("Unsupported viewing status.");
      const nextStatus = data.status as typeof update.status;
      update.status = nextStatus;
      create.status = nextStatus;
      if (data.status === "WATCHING") {
        update.startedAt = new Date();
        create.startedAt = update.startedAt;
      }
      if (data.status === "COMPLETED") {
        update.completedAt = new Date();
        update.lastWatchedAt = update.completedAt;
        create.completedAt = update.completedAt;
        create.lastWatchedAt = update.lastWatchedAt;
      }
      if (data.status === "REWATCH") {
        update.lastWatchedAt = new Date();
        update.rewatchCount = { increment: 1 };
        create.lastWatchedAt = update.lastWatchedAt;
        create.rewatchCount = 1;
      }
    }
    if (data.rating !== undefined) {
      const rating = data.rating === null ? null : Number(data.rating);
      if (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 10)) {
        return jsonError("Rating must be between 0 and 10.");
      }
      update.personalRating = rating;
      create.personalRating = rating;
    }
    if (data.review !== undefined) {
      if (data.review !== null && typeof data.review !== "string") return jsonError("Review must be text.");
      update.review = data.review as string | null;
      create.review = update.review;
    }
    if (data.privateNotes !== undefined) {
      if (data.privateNotes !== null && typeof data.privateNotes !== "string") return jsonError("Notes must be text.");
      update.privateNotes = data.privateNotes as string | null;
      create.privateNotes = update.privateNotes;
    }
    if (typeof data.isFavourite === "boolean") {
      update.isFavourite = data.isFavourite;
      create.isFavourite = data.isFavourite;
    }

    const state = await prisma.userMediaState.upsert({
      where: { userId_mediaItemId: { userId: owner.id, mediaItemId: media.id } },
      create: { userId: owner.id, mediaItemId: media.id, ...create },
      update,
    });

    if (typeof data.isFavourite === "boolean") {
      if (data.isFavourite) {
        await prisma.userMediaFavourite.upsert({
          where: { userId_mediaItemId: { userId: owner.id, mediaItemId: media.id } },
          create: { userId: owner.id, mediaItemId: media.id },
          update: {},
        });
      } else {
        await prisma.userMediaFavourite.deleteMany({
          where: { userId: owner.id, mediaItemId: media.id },
        });
      }
    }

    return NextResponse.json({ state, isFavourite: data.isFavourite });
  } catch (error) {
    console.error("[MMA] PATCH /api/archive failed", error);
    return jsonError("Unable to update this production.", 500);
  }
}
