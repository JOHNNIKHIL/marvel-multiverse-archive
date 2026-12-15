import "dotenv/config";
import { defineConfig } from "@prisma/prisma7/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Prisma CLI / Migrate should use Supabase Session Pooler (5432)
    // or a direct connection, not the serverless transaction pooler.
    url: process.env["DIRECT_URL"],
  },
});
