import { test } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { tools, getTool, runtimeLabel } from "../lib/tools";

const root = path.resolve(import.meta.dirname, "../..");

test("tools: every entry is complete and unique", () => {
  const ids = new Set<string>();
  const hrefs = new Set<string>();
  const indexes = new Set<string>();
  for (const tool of tools) {
    for (const key of ["id", "name", "tagline", "description", "category", "href", "hue", "runtime", "index"] as const) {
      assert.ok(tool[key], `${tool.id}.${key} is required`);
    }
    assert.ok(!ids.has(tool.id), `duplicate id ${tool.id}`);
    assert.ok(!hrefs.has(tool.href), `duplicate href ${tool.href}`);
    assert.ok(!indexes.has(tool.index), `duplicate index ${tool.index}`);
    ids.add(tool.id);
    hrefs.add(tool.href);
    indexes.add(tool.index);
    assert.ok(runtimeLabel[tool.runtime], `runtime label missing for ${tool.runtime}`);
  }
});

test("tools: the four production tools are registered", () => {
  assert.deepStrictEqual(
    tools.map((t) => t.id).sort(),
    ["audio-editor", "typewriter", "url-shortener", "youtube-downloader"],
  );
});

test("tools: Next.js-routed tools have a page file", () => {
  for (const tool of tools.filter((t) => !t.standalone)) {
    const page = path.join(root, "src/app", tool.href, "page.tsx");
    assert.ok(fs.existsSync(page), `missing ${page}`);
  }
});

test("tools: standalone apps are served from /public with every referenced asset present", () => {
  for (const tool of tools.filter((t) => t.standalone)) {
    assert.ok(tool.href.endsWith("/"), `${tool.id} href must end with a slash so static hosts serve the directory index`);
    const dir = path.join(root, "public", tool.href);
    const index = path.join(dir, "index.html");
    assert.ok(fs.existsSync(index), `missing ${index}`);
    const html = fs.readFileSync(index, "utf8");
    // The shell uses relative asset paths so it works at the root and under a base path.
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((ref) => ref.startsWith("./") || ref.startsWith(tool.href));
    assert.ok(refs.length >= 3, "index.html should reference its script, stylesheet and icon");
    for (const ref of refs) {
      assert.ok(!ref.startsWith("/"), `${tool.id} must not use root-relative asset paths (${ref}) — they break under a base path`);
      const file = path.join(dir, ref);
      assert.ok(fs.existsSync(file), `${tool.id} references missing asset ${ref}`);
    }
    assert.ok(/href="\.\.\/" class="lp-home"/.test(html), "back link must be relative so it returns to the site root or the preview root");
  }
});

test("tools: getTool throws for unknown ids", () => {
  assert.strictEqual(getTool("audio-editor").hue, "amber");
  assert.throws(() => getTool("nope"), /Unknown tool/);
});
