import { test } from "node:test";
import assert from "node:assert";

test("next.config: static export stays free of custom routes outside development", async () => {
  const env = process.env as Record<string, string | undefined>;
  const previous = env.NODE_ENV;
  env.NODE_ENV = "production";
  try {
    const mod = await import("../../next.config");
    const config = mod.default as Record<string, unknown>;
    assert.strictEqual(config.output, "export");
    assert.strictEqual(config.distDir, "dist");
    assert.ok(!("rewrites" in config), "rewrites must only exist in development");
    assert.ok(!("redirects" in config) && !("headers" in config), "no custom routes in export config");
  } finally {
    env.NODE_ENV = previous;
  }
});
