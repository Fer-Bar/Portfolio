// Builds the guide into the folder above this one: one index.html per page, plus sitemap.xml.
// Usage: npm run build (set BASE_URL if the guide is published at another address).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { site, pages } from "./pages.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const urlOf = page => site.base + (page.slug ? `${page.slug}/` : "");
const today = new Date().toISOString().slice(0, 10);

const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 30S5 20.5 5 12a11 11 0 0 1 22 0c0 8.5-11 18-11 18Z" fill="#c2461f"/><circle cx="16" cy="12" r="4.2" fill="#fffdf8"/></svg>`;
const favicon = `data:image/svg+xml,${encodeURIComponent(logo.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"'))}`;
const icons = {
  whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.9a9 9 0 0 1-13.3 7.9L3 21l1.3-4.6A9 9 0 1 1 21 11.9Z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8Z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg>',
};

// <x-img src="a" alt="…" kind="real|illus" [phone]>caption</x-img>; two names in src make a pair.
const sizes = new Map();
async function size(name) {
  if (!sizes.has(name)) sizes.set(name, await sharp(join(root, "img", `${name}.webp`)).metadata());
  return sizes.get(name);
}
async function figures(html, prefix) {
  let first = true;
  const parts = [];
  let last = 0;
  for (const match of html.matchAll(/<x-img ([^>]*)>([\s\S]*?)<\/x-img>/g)) {
    parts.push(html.slice(last, match.index));
    last = match.index + match[0].length;
    const attr = name => match[1].match(new RegExp(`${name}="([^"]*)"`))?.[1];
    const names = attr("src").split(",").map(name => name.trim());
    const alts = (attr("alt") ?? "").split("|");
    const kind = attr("kind") === "real" ? '<span class="chip real">Captura real</span>' : '<span class="chip illus">Ilustración</span>';
    const phone = /\bphone\b/.test(match[1]) || names.length > 1;
    const imgs = [];
    for (const [i, name] of names.entries()) {
      const { width, height } = await size(name);
      const loading = first ? 'fetchpriority="high"' : 'loading="lazy"';
      first = false;
      imgs.push(`<img src="${prefix}img/${name}.webp" alt="${escape(alts[i] ?? alts[0])}" width="${width}" height="${height}" ${loading} decoding="async">`);
    }
    const extra = ["narrow", "scroll"].filter(name => new RegExp(`\\b${name}\\b`).test(match[1]));
    const classes = [attr("kind") === "real" ? "real" : "illus", phone && "phone", names.length > 1 && "pair", ...extra].filter(Boolean).join(" ");
    parts.push(`<figure class="${classes}">${imgs.join("")}<figcaption>${kind}${match[2].trim()}</figcaption></figure>`);
  }
  parts.push(html.slice(last));
  return parts.join("");
}

function minutes(html) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 200));
}

function structured(page, url, image) {
  const author = { "@type": "Person", name: site.author.name, url: site.author.url };
  if (!page.slug) {
    return { "@context": "https://schema.org", "@type": "WebSite", name: site.name, description: page.description, url, inLanguage: "es", publisher: author };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", headline: page.title, description: page.description, image, url, mainEntityOfPage: url,
        inLanguage: "es", datePublished: site.published, dateModified: today, author, publisher: author,
      },
      {
        "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.base },
          { "@type": "ListItem", position: 2, name: page.short, item: url },
        ],
      },
    ],
  };
}

function card(page, prefix) {
  const facts = (page.facts ?? []).slice(0, 2).map(([key, value]) => `<li>${escape(key)}: <b>${escape(value)}</b></li>`).join("");
  return `<a class="card" href="${prefix}${page.slug}/">
      <img src="${prefix}img/${page.cover}.webp" alt="" width="150" height="150" loading="lazy" decoding="async">
      <span><span class="kicker" style="margin:0 0 6px;font-size:12px">${escape(page.kicker)}</span><h3>${escape(page.short)}</h3><p>${escape(page.description)}</p>${facts ? `<ul class="facts">${facts}</ul>` : ""}</span>
    </a>`;
}

async function render(page, index) {
  const url = urlOf(page);
  const prefix = page.slug ? "../" : "";
  const image = `${site.base}img/og/${page.slug || "inicio"}.jpg`;
  let body = readFileSync(join(here, "pages", `${page.slug || "index"}.html`), "utf8");
  body = body.replaceAll("{{root}}", prefix);
  const guides = pages.filter(item => item.slug);
  body = body.replace("{{cards}}", `<ul class="cards">${guides.map(item => `<li>${card(item, prefix)}</li>`).join("")}</ul>`);
  body = await figures(body, prefix);
  const next = page.slug ? pages[index + 1] ?? pages[1] : null;
  const facts = [...(page.facts ?? [])];
  if (page.slug && !facts.some(([key]) => key === "Lectura")) facts.push(["Lectura", `${minutes(body)} min`]);
  const share = `https://wa.me/?text=${encodeURIComponent(`${page.title} ${url}`)}`;
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(page.slug ? `${page.title} | ${site.name}` : page.title)}</title>
  <meta name="description" content="${escape(page.description)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#fffdf8">
  <meta property="og:type" content="${page.slug ? "article" : "website"}">
  <meta property="og:locale" content="es_BO">
  <meta property="og:site_name" content="${escape(site.name)}">
  <meta property="og:title" content="${escape(page.title)}">
  <meta property="og:description" content="${escape(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${favicon}">
  <link rel="stylesheet" href="${prefix}assets/guia.css">
  <script defer src="${prefix}assets/guia.js"></script>
  <script type="application/ld+json">${JSON.stringify(structured(page, url, image)).replaceAll("<", "\\u003c")}</script>
</head>
<body>
  <a class="skip" href="#contenido">Ir al contenido</a>
  <header class="site"><div class="wrap">
    <a class="logo" href="${prefix || "./"}">${logo}${escape(site.name)}</a>
    <nav aria-label="Sitio"><a href="${prefix}#guias">Guías</a></nav>
  </div></header>
  <main id="contenido" class="wrap">
    ${page.slug ? `<p class="crumbs"><a href="../">${escape(site.name)}</a> › ${escape(page.short)}</p>` : ""}
    <header class="hero">
      <span class="kicker">${escape(page.kicker)}</span>
      <h1>${escape(page.slug ? page.title : site.name)}</h1>
      ${facts.length ? `<ul class="facts">${facts.map(([key, value]) => `<li>${escape(key)}: <b>${escape(value)}</b></li>`).join("")}</ul>` : ""}
      ${page.slug ? `<p class="meta">Por <a href="${site.author.url}">${escape(site.author.name)}</a> · Actualizada el ${today.split("-").reverse().join("/")}</p>` : ""}
    </header>
    ${body}
    <div class="share"><strong>Compártelo con otro negocio:</strong>
      <a class="btn wa" href="${share}" target="_blank" rel="noopener">${icons.whatsapp}WhatsApp</a>
      <a class="btn" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">${icons.facebook}Facebook</a>
      <button class="btn" type="button" data-copy-link>${icons.link}Copiar enlace</button>
      <button class="btn" type="button" data-share>${icons.share}Más</button>
    </div>
    ${next ? `<div class="next"><span class="label">Sigue con</span>${card(next, prefix)}</div>` : ""}
  </main>
  <footer class="site-footer"><div class="wrap">
    <nav aria-label="Guías">${pages.map(item => `<a href="${prefix}${item.slug ? `${item.slug}/` : ""}">${escape(item.short)}</a>`).join("")}</nav>
    <p>Hecho en Sucre por <a href="${site.author.url}">${escape(site.author.name)}</a>. Puedes compartir y usar estas guías citando la fuente.</p>
    <p>Las ilustraciones resumen los pasos; las pantallas de Google, WhatsApp y otras apps cambian con el tiempo. Las capturas reales están marcadas. Esta guía no está afiliada a Google, Meta, Microsoft ni Apple.</p>
    <p>Actualizada el ${today.split("-").reverse().join("/")}.</p>
  </div></footer>
</body>
</html>
`;
}

for (const [index, page] of pages.entries()) {
  const folder = page.slug ? join(root, page.slug) : root;
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), await render(page, index));
  console.log("page", page.slug || "index");
}
writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url><loc>${urlOf(page)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
