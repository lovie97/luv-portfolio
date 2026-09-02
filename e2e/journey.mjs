// End-to-end visitor journeys (desktop + mobile) against a running site.
// usage: npm run test:e2e            (expects http://localhost:3000; set E2E_BASE_URL to override)
//        node e2e/journey.mjs --engine=webkit   (after `npx playwright install webkit`)
// Requires: npx playwright install chromium
// Home → Work → project CTA → Tools → tool → use it → back → Typewriter → Contact
import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split("=").slice(1).join("=");
const base = (process.env.E2E_BASE_URL || arg("base", "http://localhost:3000")).replace(/\/+$/, "");
const prefix = new URL(base).pathname.replace(/\/+$/, "");
const atHome = (u) => u.pathname === `${prefix}/` || u.pathname === prefix;
const engineName = arg("engine", "chromium");
const out = path.join(import.meta.dirname, "output", `journey-${engineName}`); fs.mkdirSync(out, { recursive: true });
const engine = engineName === "webkit" ? webkit : chromium;
const browser = await engine.launch({ args: engineName === "chromium" ? ["--autoplay-policy=no-user-gesture-required"] : [] });
const results = []; const ok = (n, c, e = "") => results.push(`${c ? "PASS" : "FAIL"} ${n}${e ? " — " + e : ""}`);
/** html uses scroll-behavior: smooth — wait until the scroll position stops changing. */
async function settleScroll(page) {
  let last = await page.evaluate(() => scrollY);
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(200);
    const now = await page.evaluate(() => scrollY);
    if (Math.abs(now - last) < 0.5 && i > 1) break;
    last = now;
  }
}
const issues = [];

async function run(label, ctxOpts, mobile) {
  const ctx = await browser.newContext({ colorScheme: "dark", acceptDownloads: true, ...ctxOpts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => issues.push(`${label} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|api\/(info|download)|status of 500/.test(m.text())) issues.push(`${label} console.error: ${m.text().slice(0, 160)}`); });
  const shot = (n) => page.screenshot({ path: path.join(out, `${label}-${n}.png`) });
  const nav = async () => { if (mobile) { await page.locator('button[aria-controls="site-menu"]').click(); await page.waitForTimeout(500); return page.getByRole("dialog"); } return page.getByRole("navigation", { name: "Primary" }); };

  // 1 Home
  await page.goto(base + "/", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  ok(`${label}: home loads with hero headline`, /Complex problems/.test(await page.locator("h1").textContent()));
  await shot("01-home");
  // scrolled nav state
  await page.evaluate(() => window.scrollTo(0, 500)); await page.waitForTimeout(800); await shot("02-nav-scrolled");
  const pillInside = await page.evaluate(() => { const el = document.querySelector("header > div"); const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; });
  ok(`${label}: scrolled nav pill stays within viewport`, pillInside);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);

  // 2 Work via nav
  const n1 = await nav(); await n1.getByRole("link", { name: /^Work/ }).click(); await page.waitForTimeout(1500);
  const workTop = await page.evaluate(() => document.querySelector("#work").getBoundingClientRect().top);
  ok(`${label}: Work nav lands below the fixed header`, workTop > 40 && workTop < 260, `top=${Math.round(workTop)}`);
  await shot("03-work");
  // 3 Project CTA (Lab-01 → contact)
  await page.getByRole("link", { name: "Ask about access" }).click(); await page.waitForTimeout(1600);
  ok(`${label}: Lab-01 CTA reaches contact`, await page.evaluate(() => Math.abs(document.querySelector("#contact").getBoundingClientRect().top) < 320));
  // Voice CTA
  await page.evaluate(() => document.querySelector("#work").scrollIntoView()); await page.waitForTimeout(600);
  await page.getByRole("link", { name: "Talk about a voice agent" }).click(); await page.waitForTimeout(1600);
  ok(`${label}: Voice CTA reaches contact`, await page.evaluate(() => Math.abs(document.querySelector("#contact").getBoundingClientRect().top) < 320));
  // Web tools tile → audio studio
  await page.evaluate(() => document.getElementById("project-web-tools").scrollIntoView()); await page.waitForTimeout(700);
  await page.getByRole("link", { name: "Open Audio Studio" }).click(); await page.waitForURL((u) => /\/tools\/audio-editor\/?$/.test(u.pathname)); await page.waitForTimeout(600);
  ok(`${label}: Web Tools tile opens Audio Studio`, /\/tools\/audio-editor\/?$/.test(new URL(page.url()).pathname));
  await shot("04-audio-empty");
  // 4 use the tool
  await page.setInputFiles("#audio-file", path.join(import.meta.dirname, "fixtures-tone.wav"));
  await page.waitForFunction(() => !/Rendering|Decoding/.test([...document.querySelectorAll("[role=status]")].map((e) => e.textContent).join(" ")) && !!document.querySelector(".studio-wave"), null, { timeout: 20000 });
  await page.waitForTimeout(400);
  await page.locator(".studio-wave").scrollIntoViewIfNeeded();
  await settleScroll(page);
  const box = await page.locator(".studio-wave").boundingBox();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(220); await page.mouse.move(box.x + box.width * 0.4, box.y + box.height / 2, { steps: 6 }); await page.mouse.move(box.x + box.width * 0.55, box.y + box.height / 2, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(500);
  if ((await page.locator(".chip-hue:has-text('Selection')").count()) === 0) {
    // WebKit occasionally drops the first synthetic drag; a real user simply drags again.
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(220); await page.mouse.move(box.x + box.width * 0.45, box.y + box.height / 2, { steps: 8 }); await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(500);
  }
  const chipCount = await page.locator(".chip-hue:has-text('Selection')").count();
  if (chipCount === 0) {
    const diag = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); const chain = []; let n = el; while (n && chain.length < 6) { chain.push(n.tagName + "." + (n.className || "").toString().slice(0, 28) + (n.getAttribute?.("role") ? "[" + n.getAttribute("role") + "]" : "")); n = n.parentElement; } return { chain, statuses: [...document.querySelectorAll("[role=status]")].map((e) => e.textContent.trim().slice(0, 40)), active: document.activeElement?.tagName + "." + (document.activeElement?.className || "").toString().slice(0, 30), shadowWrapper: !!document.querySelector(".studio-wave > div > div")?.shadowRoot?.querySelector(".wrapper"), scrollY, disabledTrim: document.querySelector("button[title='Keep only the selection']")?.disabled }; }, [box.x + box.width * 0.3, box.y + box.height / 2]);
    console.log("DIAG no selection:", JSON.stringify(diag));
    await page.screenshot({ path: path.join(out, `${label}-diag-no-selection.png`) });
  }
  ok(`${label}: drag creates a selection`, chipCount === 1);
  await page.getByRole("button", { name: /Trim/ }).click();
  await page.waitForFunction(() => !/Rendering/.test([...document.querySelectorAll("[role=status]")].map((e) => e.textContent).join(" ")), null, { timeout: 20000 });
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 15000 }), page.getByRole("button", { name: "Export WAV" }).click()]);
  ok(`${label}: trim + export works`, /-edit\.wav$/.test(dl.suggestedFilename()), dl.suggestedFilename());
  await shot("05-audio-edited");
  // 5 back to tools via breadcrumb, then registry → shortener
  await page.getByRole("link", { name: /Labs/ }).click(); await page.waitForURL((u) => /\/tools\/?$/.test(u.pathname)); await page.waitForTimeout(600);
  ok(`${label}: breadcrumb returns to registry`, /\/tools\/?$/.test(new URL(page.url()).pathname));
  await shot("06-registry");
  await page.getByRole("link", { name: /URL Shortener/ }).first().click(); await page.waitForURL((u) => /\/tools\/url-shortener\/?$/.test(u.pathname));
  await page.fill("#long-url", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog");
  await page.locator("form button[type=submit]").click();
  const got = await page.waitForSelector("text=Short link ready", { timeout: 25000 }).then(() => true).catch(() => false);
  ok(`${label}: shortener produces a link`, got);
  if (got) { await page.getByRole("button", { name: "Copy link" }).click(); await page.waitForTimeout(300); ok(`${label}: copy feedback`, await page.locator("text=Copied").first().isVisible()); }
  await shot("07-shortener");
  // 6 browser back → registry → back → audio? then typewriter
  await page.goBack(); await page.waitForURL((u) => /\/tools\/?$/.test(u.pathname)); ok(`${label}: browser back to registry`, /\/tools\/?$/.test(new URL(page.url()).pathname));
  await page.getByRole("link", { name: /Typewriter/ }).first().click(); await page.waitForURL((u) => u.pathname.startsWith(`${prefix}/typewriter`)); await page.waitForTimeout(1500);
  ok(`${label}: Typewriter opens`, /typewriter/.test(page.url()) && /WPM/i.test(await page.locator("#root").innerText()));
  await shot("08-typewriter");
  await page.locator("a.lp-home").click({ timeout: 8000 }).catch(() => page.locator("a.lp-home").click({ force: true })); await page.waitForURL(atHome);
  // Full page load: wait for hydration (the canvas only mounts client-side) before using client navigation.
  await page.waitForSelector("canvas", { timeout: 10000 }).catch(() => {}); await page.waitForTimeout(600);
  ok(`${label}: Typewriter back link returns home`, atHome(new URL(page.url())));
  // 7 contact
  const n2 = await nav(); await n2.getByRole("link", { name: /^Contact/ }).click();
  await settleScroll(page);
  const contactTop = await page.evaluate(() => Math.round(document.querySelector("#contact").getBoundingClientRect().top));
  ok(`${label}: Contact reachable`, Math.abs(contactTop) < 320, `top=${contactTop}`);
  const li = page.getByRole("link", { name: "Message me on LinkedIn" });
  ok(`${label}: LinkedIn CTA is a safe external link`, (await li.getAttribute("href")) === "https://www.linkedin.com/in/luv-patel97/" && (await li.getAttribute("target")) === "_blank" && /noopener/.test((await li.getAttribute("rel")) || ""));
  await shot("09-contact");
  await ctx.close();
}

await run("desktop", { viewport: { width: 1440, height: 900 } }, false);
await run("mobile", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, true);
await browser.close();
console.log(results.join("\n"));
console.log(issues.length ? "\n--- runtime issues ---\n" + [...new Set(issues)].join("\n") : "\nno runtime errors");
if (results.some((r) => r.startsWith("FAIL"))) process.exitCode = 1;
