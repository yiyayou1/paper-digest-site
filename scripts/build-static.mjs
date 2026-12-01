import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { digestData } from "../worker/data.js";
import { page } from "../worker/index.js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(projectRoot, "public");
const datesDir = path.join(outputDir, "dates");
const digests = digestData.digests || [];

if (!digests.length) throw new Error("No digest data is available for the static site.");

await rm(outputDir, { recursive: true, force: true });
await mkdir(datesDir, { recursive: true });
await writeFile(
  path.join(outputDir, "index.html"),
  page(digests[0], digests, "dates/"),
  "utf8",
);
for (const digest of digests) {
  await writeFile(
    path.join(datesDir, `${digest.date}.html`),
    page(digest, digests, "./"),
    "utf8",
  );
}
await writeFile(
  path.join(outputDir, "health.json"),
  JSON.stringify({ ok: true, digests: digests.length, latest: digests[0].date }),
  "utf8",
);
console.log(`Built ${digests.length} digest page(s) in ${outputDir}`);
