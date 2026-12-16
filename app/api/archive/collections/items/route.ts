import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const OWNER_ID = "00000000-0000-4000-8000-000000000616";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "A JSON object is required." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const collectionId = typeof data.collectionId === "string" ? data.collectionId : "";
    const slug = typeof data.slug === "string" ? data.slug.trim() : "";
    if (!collectionId || !slug) {
      return NextResponse.json({ error: "collectionId and production slug are required." }, { status: 400 });
    }

    const [collection, media] = await Promise.all([
      prisma.userCollection.findFirst({ where: { id: collectionId, userId: OWNER_ID }, select: { id: true } }),
      prisma.mediaItem.findUnique({ where: { slug }, select: { id: true } }),
    ]);
    if (!collection) return NextResponse.json({ error: "Collection not found." }, { status: 404 });
    if (!media) return NextResponse.json({ error: "Production not found." }, { status: 404 });

    const entry = await prisma.collectionMediaItem.upsert({
      where: { collectionId_mediaItemId: { collectionId, mediaItemId: media.id } },
      create: { collectionId, mediaItemId: media.id },
      update: {},
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("[MMA] POST collection item failed", error);
    return NextResponse.json({ error: "Unable to add production to collection." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const collectionId = request.nextUrl.searchParams.get("collectionId") ?? "";
    const slug = request.nextUrl.searchParams.get("slug") ?? "";
    const media = await prisma.mediaItem.findUnique({ where: { slug }, select: { id: true } });
    if (!collectionId || !media) {
      return NextResponse.json({ error: "Valid collectionId and production slug are required." }, { status: 400 });
    }

    const result = await prisma.collectionMediaItem.deleteMany({
      where: { collectionId, mediaItemId: media.id, collection: { userId: OWNER_ID } },
    });
    return NextResponse.json({ deleted: result.count });
  } catch (error) {
    console.error("[MMA] DELETE collection item failed", error);
    return NextResponse.json({ error: "Unable to remove production from collection." }, { status: 500 });
  }
}
