import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import catalogue from "../data/mcu-feature-films.json" with { type: "json" };

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing. Check your root .env file.");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const mcu = await prisma.universe.upsert({
    where: { slug: "marvel-cinematic-universe" },
    update: {},
    create: {
      slug: "marvel-cinematic-universe",
      name: "Marvel Cinematic Universe",
      shortName: "MCU",
      universeType: "CINEMATIC_UNIVERSE",
      isOfficial: true,
      description: "Marvel Studios' interconnected live-action screen continuity. Membership and canon claims should be sourced and reviewed individually."
    }
  });

  const disneySource = await prisma.source.upsert({
    where: { url: catalogue.source_url },
    update: { accessedAt: new Date(catalogue.accessed) },
    create: {
      name: "How To Watch The Marvel Movies In Release Date Order On Disney+",
      sourceType: "OFFICIAL_STREAMER",
      publisher: "Disney+",
      url: catalogue.source_url,
      publishedAt: new Date(catalogue.source_revised)
    }
  });

  for (const record of catalogue.records) {
    const media = await prisma.mediaItem.upsert({
      where: { slug: record.slug },
      update: {
        title: record.title,
        releaseYear: record.releaseYear,
        status: record.status as "RELEASED" | "UPCOMING" | "ANNOUNCED",
        productionStatus: record.status === "RELEASED" ? "RELEASED" : "UNKNOWN",
        isMarvelProduced: true,
        isMarvelBased: true,
        catalogueNotes: `Disney+ guide grouping: ${record.phase}. Verify exact territory-specific release date separately.`
      },
      create: {
        slug: record.slug,
        title: record.title,
        mediaType: "MOVIE",
        status: record.status as "RELEASED" | "UPCOMING" | "ANNOUNCED",
        productionStatus: record.status === "RELEASED" ? "RELEASED" : "UNKNOWN",
        releaseYear: record.releaseYear,
        isMarvelProduced: true,
        isMarvelBased: true,
        catalogueNotes: `Disney+ guide grouping: ${record.phase}. Verify exact territory-specific release date separately.`
      }
    });

    await prisma.mediaUniverseMembership.upsert({
      where: {
        mediaItemId_universeId_membershipType: {
          mediaItemId: media.id,
          universeId: mcu.id,
          membershipType: "PRIMARY"
        }
      },
      update: { isPrimary: true, continuityStatus: "CONFIRMED" },
      create: {
        mediaItemId: media.id,
        universeId: mcu.id,
        membershipType: "PRIMARY",
        continuityStatus: "CONFIRMED",
        isPrimary: true,
        notes: "Included in the official Disney+ MCU release-order guide; review canon details and cross-continuity edge cases independently."
      }
    });

    await prisma.sourceClaim.upsert({
      where: {
        sourceId_mediaItemId_claimType: {
          sourceId: disneySource.id,
          mediaItemId: media.id,
          claimType: "OTHER"
        }
      },
      update: {
        claimText: `Disney+ includes "${record.title}" in its MCU feature-film release-order guide (${record.phase}).`,
        verification: "VERIFIED",
        confidence: 0.98,
        checkedAt: new Date(catalogue.accessed),
        reviewerNotes: "Source supports title inclusion and grouping; it does not establish all territory-specific release dates or every continuity interpretation."
      },
      create: {
        sourceId: disneySource.id,
        mediaItemId: media.id,
        claimType: "OTHER",
        claimText: `Disney+ includes "${record.title}" in its MCU feature-film release-order guide (${record.phase}).`,
        verification: "VERIFIED",
        confidence: 0.98,
        checkedAt: new Date(catalogue.accessed),
        reviewerNotes: "Source supports title inclusion and grouping; it does not establish all territory-specific release dates or every continuity interpretation."
      }
    });
  }

  console.log(`Seed complete: ${catalogue.records.length} MCU feature-film records processed.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
