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

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}

export async function GET() {
  try {
    const owner = await getOwner();
    const collections = await prisma.userCollection.findMany({
      where: { userId: owner.id },
      include: {
        items: {
          include: { mediaItem: { select: { id: true, slug: true, title: true, mediaType: true, releaseYear: true, posterUrl: true } } },
          orderBy: { addedAt: "desc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ collections });
  } catch (error) {
    console.error("[MMA] GET collections failed", error);
    return NextResponse.json({ error: "Unable to load collections." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "A JSON object is required." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const name = typeof data.name === "string" ? data.name.trim() : "";
    if (name.length < 2 || name.length > 100) {
      return NextResponse.json({ error: "Collection name must be between 2 and 100 characters." }, { status: 400 });
    }

    const owner = await getOwner();
    const baseSlug = slugify(name) || "collection";
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.userCollection.findUnique({
      where: { userId_slug: { userId: owner.id, slug } },
      select: { id: true },
    })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const collection = await prisma.userCollection.create({
      data: {
        userId: owner.id,
        name,
        slug,
        description: typeof data.description === "string" ? data.description.slice(0, 1000) : null,
      },
    });
    return NextResponse.json({ collection }, { status: 201 });
  } catch (error) {
    console.error("[MMA] POST collections failed", error);
    return NextResponse.json({ error: "Unable to create collection." }, { status: 500 });
  }
}
