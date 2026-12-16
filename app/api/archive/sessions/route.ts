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

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "A JSON object is required." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const slug = typeof data.slug === "string" ? data.slug.trim() : "";
    if (!slug) return NextResponse.json({ error: "A production slug is required." }, { status: 400 });

    const media = await prisma.mediaItem.findUnique({ where: { slug }, select: { id: true } });
    if (!media) return NextResponse.json({ error: "Production not found." }, { status: 404 });

    const minutes = data.minutesWatched === undefined ? null : Number(data.minutesWatched);
    if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440)) {
      return NextResponse.json({ error: "minutesWatched must be an integer from 1 to 1440." }, { status: 400 });
    }

    const watchedAt = data.watchedAt ? new Date(String(data.watchedAt)) : new Date();
    if (Number.isNaN(watchedAt.getTime())) {
      return NextResponse.json({ error: "watchedAt must be a valid date." }, { status: 400 });
    }

    const owner = await getOwner();
    const state = await prisma.userMediaState.upsert({
      where: { userId_mediaItemId: { userId: owner.id, mediaItemId: media.id } },
      create: {
        userId: owner.id,
        mediaItemId: media.id,
        status: "WATCHING",
        startedAt: watchedAt,
        lastWatchedAt: watchedAt,
      },
      update: { lastWatchedAt: watchedAt },
    });

    const session = await prisma.watchSession.create({
      data: {
        userId: owner.id,
        mediaItemId: media.id,
        userMediaStateId: state.id,
        watchedAt,
        minutesWatched: minutes,
        sessionType: typeof data.sessionType === "string" ? data.sessionType.slice(0, 80) : "WATCH",
        notes: typeof data.notes === "string" ? data.notes.slice(0, 4000) : null,
      },
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error("[MMA] POST /api/archive/sessions failed", error);
    return NextResponse.json({ error: "Unable to record this viewing session." }, { status: 500 });
  }
}
