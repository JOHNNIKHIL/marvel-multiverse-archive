
import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * Runtime database connection.
 *
 * DATABASE_URL should contain the Supabase Transaction Pooler URL.
 * This connection is used by the Next.js application.
 */
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not configured. " +
    "Please add your Supabase Transaction Pooler connection string " +
    "to your environment variables."
  );
}

/**
 * Reuse the Prisma Client instance during Next.js development.
 *
 * This prevents multiple database connections from being created
 * whenever Next.js hot-reloads application modules.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * PostgreSQL driver adapter.
 */
const adapter = new PrismaPg({
  connectionString,
});

/**
 * Create or reuse the Prisma Client instance.
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

/**
 * Cache Prisma Client outside production.
 *
 * This is particularly useful during Next.js development.
 */
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
