// "The World Today — Sunday, 29 November 2026" (nurz, news-image-20261129).
// Copies the pre-drawn front-page image entry.png to the output directory.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const src = join(here, "entry.png");
try {
  // Self-check: the image must be a real PNG within the competition limits.
  const bytes = readFileSync(src);
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("entry.png is not a PNG (bad magic bytes)");
  }
  if (bytes.length > 1048576) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
  }
  mkdirSync(outDir, { recursive: true });
  copyFileSync(src, join(outDir, "entry.png"));
  console.log(`wrote entry.png (${width}x${height}, ${bytes.length} bytes)`);
} catch (err) {
  console.error(`news29-nurz: FAILED to produce entry.png — ${(err as Error).message}`);
  console.error("news29-nurz: check that entry.png sits beside main.ts and is a valid PNG <= 1 MiB, <= 1024x1024.");
  process.exit(1);
}
