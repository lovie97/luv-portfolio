import { test } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { site } from "../lib/site";
import { tools } from "../lib/tools";
import sitemap from "../app/sitemap";
import robots from "../app/robots";

const root = path.resolve(import.meta.dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");

test("sitemap covers the home page, the tools index and every tool", () => {
  const urls = sitemap().map((e) => e.url);
  assert.ok(urls.includes(site.url));
  assert.ok(urls.includes(`${site.url}/tools`));
  for (const tool of tools) assert.ok(urls.includes(`${site.url}${tool.href}`), `sitemap missing ${tool.href}`);
  assert.strictEqual(new Set(urls).size, urls.length, "no duplicate URLs");
});

test("robots allows crawling and points at the sitemap", () => {
  const r = robots();
  assert.strictEqual(r.sitemap, `${site.url}/sitemap.xml`);
  assert.deepStrictEqual(r.rules, { userAgent: "*", allow: "/" });
});

test("root layout: metadataBase, skip link, landmarks and fonts", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /metadataBase: new URL\(site\.url\)/);
  assert.match(layout, /skip-link/);
  assert.match(layout, /<main id="content" tabIndex=\{-1\}/);
  assert.match(layout, /Bricolage_Grotesque/);
  assert.match(layout, /variable: "--font-geist-mono"/, "mono font variable must match the CSS token");
  assert.match(layout, /<SiteNav \/>/);
  assert.match(layout, /<SiteFooter year=/);
});

test("home page composes every section", () => {
  const page = read("src/app/page.tsx");
  for (const section of ["<Hero />", "<Work />", "<About />", "<Capabilities />", "<Contact />"]) {
    assert.ok(page.includes(section), `${section} missing from home page`);
  }
});

test("navigation targets exist as section ids on the home page", () => {
  const components = ["Work", "About", "Contact"].map((n) => read(`src/components/home/${n}.tsx`)).join("\n");
  for (const item of site.nav) {
    if (!item.href.startsWith("/#")) continue;
    const id = item.href.slice(2);
    assert.ok(components.includes(`id="${id}"`), `no section with id="${id}" for nav item ${item.label}`);
  }
});

test("design tokens: theme, focus ring and reduced-motion handling are defined", () => {
  const css = read("src/app/globals.css");
  assert.match(css, /--color-bg: #08090b/);
  assert.match(css, /--font-display: var\(--font-bricolage\)/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\[data-hue="teal"\]/);
});

test("YouTube downloader keeps the backend contract", () => {
  const src = read("src/app/tools/youtube-downloader/YoutubeDownloader.tsx");
  assert.match(src, /process\.env\.NEXT_PUBLIC_API_URL/);
  assert.match(src, /\/api\/info/);
  assert.match(src, /\/api\/download/);
  assert.match(src, /formatId: format === "mp3" \? "bestaudio" : "best"/);
});

test("URL shortener keeps the TinyURL integration and history key", () => {
  const src = read("src/app/tools/url-shortener/UrlShortener.tsx");
  assert.match(src, /tinyurl\.com\/api-create\.php\?url=/);
  assert.match(src, /"shortened-links"/);
});
