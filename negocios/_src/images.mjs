// Renders the illustrations in shots/*.html and the share images, and converts real captures.
// Usage: npm run images [-- name-filter]
import { readdirSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";
import { pages } from "./pages.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "img");
const filter = process.argv[2] ?? "";
mkdirSync(join(out, "og"), { recursive: true });

const webp = (buffer, file, width) => sharp(buffer).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(file);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  // First the screenshots of real pages, which some illustrations reuse. Kept outside Git in real/ (see README).
  const real = join(here, "real");
  if (existsSync(real)) {
    for (const name of readdirSync(real).filter(file => file.endsWith(".png"))) {
      if (!name.includes(filter)) continue;
      const image = sharp(join(real, name));
      const { width } = await image.metadata();
      await webp(await image.toBuffer(), join(out, name.replace(/\.png$/, ".webp")), Math.min(width, name.startsWith("escritorio-") ? 1400 : 760));
      console.log("real", name);
    }
  }
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1700, height: 1200 } });
  for (const file of readdirSync(join(here, "shots")).filter(name => name.endsWith(".html") && name !== "og.html")) {
    await page.goto(pathToFileURL(join(here, "shots", file)).href);
    await page.evaluate(() => document.fonts.ready);
    for (const shot of await page.locator(".shot").all()) {
      const id = await shot.getAttribute("id");
      if (!id.includes(filter)) continue;
      const width = (await shot.boundingBox()).width > 500 ? 1400 : 760;
      await webp(await shot.screenshot({ omitBackground: true }), join(out, `${id}.webp`), width);
      console.log("img", id);
    }
  }

  // 1200×630 pictures for WhatsApp, Facebook and search results.
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const item of pages) {
    if (!item.slug.includes(filter) && filter) continue;
    const url = new URL(pathToFileURL(join(here, "shots", "og.html")).href);
    url.searchParams.set("title", item.ogTitle ?? item.title);
    url.searchParams.set("kicker", item.kicker ?? "");
    url.searchParams.set("art", item.ogArt ?? "");
    await og.goto(url.href);
    await og.evaluate(() => document.fonts.ready);
    await og.waitForTimeout(150);
    await sharp(await og.screenshot()).jpeg({ quality: 82, mozjpeg: true }).toFile(join(out, "og", `${item.slug || "inicio"}.jpg`));
    console.log("og", item.slug || "inicio");
  }

} finally {
  await browser.close();
}
