// Draws how a page's link preview (Open Graph tags) will look when the link is texted or shared, so Jasmine can
// approve it before a new page goes live (see CLAUDE.md).
//
// Usage, with the site running (npm run build && npx next start -p 3000):
//   node scripts/link-preview.mjs http://localhost:3000/contact preview.png
//
// It reads og:title, og:description and og:image from the page, and draws an iMessage-style preview (image,
// title, site) next to a LinkedIn / Facebook / WhatsApp-style one (wide image, title, description, site).
// Needs Playwright (preinstalled in Claude's cloud sessions; otherwise `npm i -D playwright`).
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const [pageUrl, out = "link-preview.png"] = process.argv.slice(2);
if (!pageUrl) {
  console.error("Usage: node scripts/link-preview.mjs <page url> [output.png]");
  process.exit(1);
}

const html = await (await fetch(pageUrl)).text();
const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (prop) => {
  const m = html.match(new RegExp(`<meta[^>]+(?:property|name)="${prop}"[^>]+content="([^"]*)"`));
  return m ? decode(m[1]) : "";
};
const title = meta("og:title") || decode(html.match(/<title>([^<]*)/)?.[1] ?? "");
const description = meta("og:description");
const imageUrl = meta("og:image");
const site = new URL(imageUrl || pageUrl).hostname.replace(/^www\./, "");
// The tags point at the live site; load the image from the site being previewed instead.
const image = imageUrl ? new URL(new URL(imageUrl).pathname, pageUrl).href : "";

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const card = (variant) => `
  <div class="col">
    <p class="label">${variant === "imessage" ? "iMessage" : "LinkedIn · Facebook · WhatsApp"}</p>
    <div class="card ${variant}">
      ${image ? `<img src="${esc(image)}">` : `<div class="noimg">No preview image</div>`}
      <div class="text">
        <p class="title">${esc(title || "(no title)")}</p>
        ${variant === "social" && description ? `<p class="desc">${esc(description)}</p>` : ""}
        <p class="site">${esc(site)}</p>
      </div>
    </div>
  </div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 860, height: 700 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><html><head><style>
  body { margin: 0; padding: 28px; background: #fff; font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; display: flex; gap: 36px; align-items: flex-start; }
  .label { margin: 0 0 8px; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #888; }
  .card { overflow: hidden; background: #e9e9eb; }
  .card img { display: block; width: 100%; object-fit: cover; }
  .imessage { width: 300px; border-radius: 18px; }
  .imessage img { aspect-ratio: 1; max-height: 300px; }
  .social { width: 440px; border-radius: 8px; background: #f3f2ef; border: 1px solid #ddd; }
  .social img { aspect-ratio: 1.91; }
  .noimg { height: 160px; display: grid; place-items: center; color: #999; font-size: 14px; }
  .text { padding: 12px 16px 14px; }
  .title { margin: 0; font-size: 16px; font-weight: 600; color: #111; line-height: 1.25; }
  .desc { margin: 6px 0 0; font-size: 14px; color: #444; line-height: 1.35; }
  .site { margin: 6px 0 0; font-size: 13px; color: #777; }
</style></head><body>${card("imessage")}${card("social")}</body></html>`);
await page.waitForLoadState("networkidle");
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewportSize({ width: 860, height });
await page.screenshot({ path: out });
await browser.close();

console.log(`title:       ${title}\ndescription: ${description}\nimage:       ${imageUrl}\nsaved:       ${out}`);
