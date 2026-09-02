// Route / link / metadata smoke test against a running site (dev server or `npx serve dist`).
// usage: node e2e/smoke.mjs [--base=http://localhost:3000]
import { chromium } from "playwright";

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split("=").slice(1).join("=");
const base = (process.env.E2E_BASE_URL || arg("base", "http://localhost:3000")).replace(/\/+$/, "");
const origin = new URL(base).origin;
const prefix = new URL(base).pathname.replace(/\/+$/, "");
const ROUTES = ["/", "/tools", "/tools/url-shortener", "/tools/youtube-downloader", "/tools/audio-editor"].map((r) => (prefix && r !== "/" ? `${r}/` : r));
const results = [];
const ok = (n, c, e = "") => results.push(`${c ? "PASS" : "FAIL"} ${n}${e ? " — " + e : ""}`);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errors.push(m.text().slice(0, 160)); });

const seen = new Set();
for (const r of ROUTES) {
  const resp = await page.goto(base + r, { waitUntil: "networkidle" });
  ok(`${r} loads (200)`, resp?.status() === 200, String(resp?.status()));
  ok(`${r} has one h1`, (await page.locator("h1").count()) === 1);
  const title = await page.title();
  ok(`${r} has a specific title`, /Luv Patel/.test(title) && (r === "/" || !title.startsWith("Luv Patel ·")), title);
  ok(`${r} has a canonical link`, (await page.locator('link[rel="canonical"]').count()) === 1);
  ok(`${r} has no horizontal overflow`, !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)));
  for (const l of await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href"), target: a.getAttribute("target"), rel: a.getAttribute("rel"), name: (a.getAttribute("aria-label") || a.textContent || "").trim() })))) {
    if (!l.name) ok(`link with a name on ${r}`, false, l.href);
    if (/^https?:/.test(l.href) && (l.target !== "_blank" || !/noopener/.test(l.rel || ""))) ok(`external link safe on ${r}`, false, l.href);
    seen.add(l.href);
  }
}
for (const h of [...seen].filter((h) => h.startsWith("/") && !h.startsWith("/#") && !h.includes("#"))) {
  const resp = await page.request.get(origin + h);
  ok(`internal href resolves ${h}`, resp.status() === 200, String(resp.status()));
}
await page.goto(base + "/", { waitUntil: "networkidle" });
for (const h of [...seen].filter((h) => h.includes("#") && h.startsWith("/"))) ok(`hash target exists ${h}`, (await page.locator("#" + h.split("#")[1]).count()) === 1);
const nf = await page.goto(base + "/this-page-does-not-exist", { waitUntil: "networkidle" });
ok("unknown route shows the designed 404", nf?.status() === 404 && /lives here/.test((await page.textContent("body")) || ""));
const tw = await page.goto(base + "/typewriter/", { waitUntil: "networkidle" });
ok(`${prefix}/typewriter/ serves the standalone app`, (tw?.status() ?? 0) < 400 && /WPM/i.test((await page.locator("#root").innerText().catch(() => "")) || ""));
await browser.close();
ok("no runtime errors during smoke", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(results.join("\n"));
if (results.some((r) => r.startsWith("FAIL"))) process.exitCode = 1;
