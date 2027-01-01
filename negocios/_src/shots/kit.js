// Icons and a street map for the illustrations. <i data-i="name"></i> becomes an SVG icon.
const paths = {
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6Z"/><path d="M10 20v-6h4v6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  star: '<path fill="currentColor" stroke="none" d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/>',
  route: '<path d="M12 3 21 12l-9 9-9-9Z"/><path d="M9 13v-2h5l-2-2m2 2-2 2"/>',
  food: '<path d="M7 3v8m-3-8v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>',
  text: '<path d="M5 6h14M5 11h14M5 16h9"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM18 18h2v2h-2z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.6A8 8 0 1 1 21 12Z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8" r="1.5"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6Z"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  sparkle: '<path d="M12 3c.5 4 3 6.5 7 7-4 .5-6.5 3-7 7-.5-4-3-6.5-7-7 4-.5 6.5-3 7-7Z"/>',
  apple: '<path fill="currentColor" stroke="none" d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9s-1.9-.8-3.1-.8A4.6 4.6 0 0 0 4.5 9.8c-1.7 2.9-.4 7.2 1.2 9.5.8 1.2 1.7 2.4 3 2.4 1.2-.1 1.6-.8 3.1-.8s1.8.8 3.1.8 2.1-1.2 2.9-2.3a10 10 0 0 0 1.3-2.7 4.2 4.2 0 0 1-2.7-4.1ZM14.1 5.6A4 4 0 0 0 15 2.7a4.2 4.2 0 0 0-2.8 1.4A3.9 3.9 0 0 0 11.3 7c1.1.1 2.2-.5 2.8-1.4Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
};
for (const el of document.querySelectorAll("[data-i]")) {
  el.outerHTML = `<svg class="ico ${el.className}" viewBox="0 0 24 24" width="${el.dataset.s ?? 24}" height="${el.dataset.s ?? 24}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[el.dataset.i]}</svg>`;
}

// A quiet street map, the same on every render.
function streets(width, height, seed = 7) {
  let n = seed;
  const rand = () => (n = (n * 9301 + 49297) % 233280) / 233280;
  let lines = "";
  for (let i = 0; i < 9; i++) {
    const y = i * 48 + rand() * 20 - 10;
    lines += `<path d="M-20 ${y} L${width + 20} ${y + 60 - rand() * 120}" stroke="#fff" stroke-width="${i % 3 ? 5 : 9}"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 56 + rand() * 24 - 12;
    lines += `<path d="M${x} -20 L${x + 50 - rand() * 100} ${height + 20}" stroke="#fff" stroke-width="${i % 4 ? 5 : 9}"/>`;
  }
  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
    <rect width="${width}" height="${height}" fill="#eef0f2"/>
    <path d="M${width * .62} -10 C ${width * .7} ${height * .3}, ${width * .45} ${height * .55}, ${width * .58} ${height + 10}" stroke="#b9dcf5" stroke-width="16" fill="none"/>
    <rect x="${width * .08}" y="${height * .62}" width="${width * .2}" height="${height * .22}" rx="8" fill="#d4ecd9"/>
    ${lines}
  </svg>`;
}
for (const el of document.querySelectorAll("[data-map]")) {
  el.insertAdjacentHTML("afterbegin", streets(el.clientWidth || 380, el.clientHeight || 250, Number(el.dataset.map) || 7));
}
const pinSvg = (color = "#ea4335") => `<svg viewBox="0 0 38 50"><path d="M19 49S2 31 2 18a17 17 0 0 1 34 0c0 13-17 31-17 31Z" fill="${color}" stroke="#b3261e" stroke-width="1.5"/><circle cx="19" cy="18" r="6.5" fill="#7d1612"/></svg>`;
for (const el of document.querySelectorAll(".pin")) el.innerHTML = pinSvg(el.dataset.color);
for (const el of document.querySelectorAll("[data-stars]")) {
  const value = Math.round(Number(el.dataset.stars));
  const size = el.dataset.s ?? 15;
  el.className = "stars-row";
  el.innerHTML = Array.from({ length: 5 }, (_, i) => `<svg class="${i < value ? "" : "off"}" viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="currentColor" d="${paths.star.match(/d="([^"]+)"/)[1]}"/></svg>`).join("");
}
