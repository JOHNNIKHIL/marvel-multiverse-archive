import { readFileSync, writeFileSync } from "node:fs";

const targets = [
  "app/api/archive/route.ts",
  "app/api/archive/sessions/route.ts",
  "app/api/archive/episodes/route.ts",
  "app/api/archive/collections/route.ts",
  "app/api/archive/collections/items/route.ts",
];

for (const file of targets) {
  let source = readFileSync(file, "utf8");
  source = source
    .replace(/^export const runtime = "nodejs";\r?\n/gm, "")
    .replace(/^export const dynamic = "force-dynamic";\r?\n/gm, "");
  writeFileSync(file, source);
  console.log(`Updated ${file}`);
}
