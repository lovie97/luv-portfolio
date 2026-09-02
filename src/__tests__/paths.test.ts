import { test } from "node:test";
import assert from "node:assert";
import { prefixPath, withBasePath } from "../lib/paths";

test("prefixPath: no-op without a base path", () => {
  assert.strictEqual(prefixPath("", "/tools"), "/tools");
});

test("prefixPath: prefixes internal paths, leaves external and hash links alone, never doubles", () => {
  assert.strictEqual(prefixPath("/new-version/", "/tools"), "/new-version/tools");
  assert.strictEqual(prefixPath("/new-version", "/typewriter/"), "/new-version/typewriter/");
  assert.strictEqual(prefixPath("/new-version", "/new-version/tools"), "/new-version/tools");
  assert.strictEqual(prefixPath("/new-version", "https://linkedin.com/x"), "https://linkedin.com/x");
  assert.strictEqual(prefixPath("/new-version", "#contact"), "#contact");
  assert.strictEqual(prefixPath("/new-version", "//cdn.example.com/a.js"), "//cdn.example.com/a.js");
});

test("withBasePath is a no-op in the default (root) build", () => {
  assert.strictEqual(withBasePath("/tools/audio-editor"), "/tools/audio-editor");
});
