import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OWNER_ID = "00000000-0000-4000-8000-000000000616";

async function getOwner() {
  return prisma.user.upsert({
    where: { id: OWNER_ID },
    create: { id: OWNER_ID, displayName: "Archive Owner" },
    update: {},
  });
}

export async function PATCH(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "A JSON object is required." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const episodeId = typeof data.episodeId === "string" ? data.episodeId : "";
    if (!episodeId) return NextResponse.json({ error: "episodeId is required." }, { status: 400 });

    const watched = data.isWatched;
    if (typeof watched !== "boolean") {
      return NextResponse.json({ error: "isWatched must be a boolean." }, { status: 400 });
    }

    const rating = data.rating === undefined || data.rating === null ? null : Number(data.rating);
    if (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 10)) {
      return NextResponse.json({ error: "Rating must be between 0 and 10." }, { status: 400 });
    }

    const owner = await getOwner();
    const progress = await prisma.episodeProgress.upsert({
      where: { userId_episodeId: { userId: owner.id, episodeId } },
      create: {
        userId: owner.id,
        episodeId,
        isWatched: watched,
        watchedAt: watched ? new Date() : null,
        rating,
        notes: typeof data.notes === "string" ? data.notes.slice(0, 4000) : null,
      },
      update: {
        isWatched: watched,
        watchedAt: watched ? new Date() : null,
        ...(data.rating !== undefined ? { rating } : {}),
        ...(data.notes !== undefined ? { notes: typeof data.notes === "string" ? data.notes.slice(0, 4000) : null } : {}),
      },
    });

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("[MMA] PATCH /api/archive/episodes failed", error);
    return NextResponse.json({ error: "Unable to update episode progress." }, { status: 500 });
  }
}
