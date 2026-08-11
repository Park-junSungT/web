/**
 * Builds page-exact webfont subsets into `public/fonts/`.
 *
 * Korean webfonts are the heaviest thing on this page by a wide margin. The
 * usual answer — Google's dynamic `unicode-range` slicing — is tuned for
 * sites with unpredictable text, and on this one landing page it pulled 35
 * files totalling ~740 KB. Subsetting to exactly the characters the page uses
 * brings that to 3 files and ~146 KB.
 *
 * The trade: this must be re-run when the copy changes. A character that is
 * missing from the subset falls back to the next family in the CSS stack, so
 * forgetting degrades the typography rather than breaking the page.
 *
 *   npm run build:fonts
 *
 * Source fonts are downloaded into a gitignored cache instead of being
 * committed — they total ~25 MB.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import subsetFont from "subset-font";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "src");
const CACHE_DIR = path.join(ROOT, ".font-cache");
const OUT_DIR = path.join(ROOT, "public", "fonts");

const SOURCES = [
  {
    name: "Pretendard",
    file: "PretendardVariable.woff2",
    out: "pretendard-subset.woff2",
    url: "https://raw.githubusercontent.com/orioncactus/pretendard/main/packages/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  },
  {
    name: "GowunBatang-Regular",
    file: "GowunBatang-Regular.ttf",
    out: "gowun-batang-400-subset.woff2",
    url: "https://raw.githubusercontent.com/google/fonts/main/ofl/gowunbatang/GowunBatang-Regular.ttf",
  },
  {
    name: "GowunBatang-Bold",
    file: "GowunBatang-Bold.ttf",
    out: "gowun-batang-700-subset.woff2",
    url: "https://raw.githubusercontent.com/google/fonts/main/ofl/gowunbatang/GowunBatang-Bold.ttf",
  },
];

/** Every character the page can render, plus headroom for small copy edits. */
async function collectCharacters() {
  const chars = new Set();

  // Full printable ASCII: emails typed into the form, dates, and any Latin
  // the copy grows into.
  for (let c = 0x20; c < 0x7f; c += 1) chars.add(String.fromCharCode(c));
  for (const c of "·—–…“”‘’•→←↑↓©®™°±×÷≤≥≠※") chars.add(c);

  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (/\.(tsx?|mdx?)$/.test(entry.name)) {
        for (const c of await readFile(full, "utf8")) chars.add(c);
      }
    }
  };
  await walk(SRC_DIR);

  return [...chars].sort().join("");
}

async function fetchSource({ file, url }) {
  const cached = path.join(CACHE_DIR, file);
  try {
    await stat(cached);
    return cached;
  } catch {
    // not cached yet
  }

  process.stdout.write(`  downloading ${file}…\n`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} responded ${response.status}`);
  }
  await writeFile(cached, Buffer.from(await response.arrayBuffer()));
  return cached;
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  const text = await collectCharacters();
  const korean = [...text].filter((c) => c >= "가" && c <= "힣").length;
  console.log(
    `Subsetting to ${[...text].length} characters (${korean} Hangul syllables)`,
  );

  let total = 0;
  for (const source of SOURCES) {
    const input = await fetchSource(source);
    const subset = await subsetFont(await readFile(input), text, {
      targetFormat: "woff2",
    });
    const outPath = path.join(OUT_DIR, source.out);
    await writeFile(outPath, subset);
    total += subset.length;
    console.log(
      `  ${source.out.padEnd(32)} ${(subset.length / 1024).toFixed(1)} KB` +
        `  (sha ${createHash("sha256").update(subset).digest("hex").slice(0, 8)})`,
    );
  }

  console.log(`Total: ${(total / 1024).toFixed(1)} KB`);
}

await main();
