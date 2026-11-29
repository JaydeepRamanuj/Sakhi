// Renders the PWA icons from inline SVG with the pre-installed Playwright Chromium.
// Usage: node scripts/make-icons.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = await import("playwright"));
}
import { mkdirSync } from "node:fs";

const petals = (fill, r = 78) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = (i * 72 - 90) * (Math.PI / 180);
    const cx = 256 + Math.cos(a) * 62;
    const cy = 256 + Math.sin(a) * 62;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.72}" ry="${r}" transform="rotate(${i * 72} ${cx} ${cy})" fill="${fill}"/>`;
  }).join("");

const flower = (scale) => `
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    ${petals("#e58a9b")}
    ${petals("#f3b3bf", 52)}
    <circle cx="256" cy="256" r="44" fill="#fff8f3"/>
    <circle cx="256" cy="256" r="22" fill="#f7c9a5"/>
  </g>`;

const bg = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#fde4e6"/><stop offset="1" stop-color="#e9dff7"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#g)"/>`;

const icons = {
  "icon-512.png": { size: 512, svg: `${bg}${flower(0.9)}` },
  "icon-192.png": { size: 192, svg: `${bg}${flower(0.9)}` },
  "maskable-512.png": { size: 512, svg: `${bg}${flower(0.66)}` },
  "apple-touch-icon.png": { size: 180, svg: `${bg}${flower(0.82)}` },
  "badge-96.png": {
    size: 96,
    svg: `<g transform="translate(256 256) scale(1.05) translate(-256 -256)">${petals("#ffffff")}<circle cx="256" cy="256" r="40" fill="transparent"/></g>`,
    transparent: true,
  },
};

mkdirSync("public/icons", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, { size, svg, transparent }] of Object.entries(icons)) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">${svg}</svg></body></html>`,
  );
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: !!transparent });
  console.log("wrote", name);
}
await browser.close();
