import { test } from "node:test";
import assert from "node:assert";
import { DEV_FALLBACK_API_URL, isLocalHostname, isServiceAvailable, resolveApiUrl } from "../lib/downloader";

test("resolveApiUrl prefers the configured URL and strips trailing slashes", () => {
  assert.deepStrictEqual(resolveApiUrl("https://api.example.com/"), { url: "https://api.example.com", configured: true });
  assert.deepStrictEqual(resolveApiUrl("  https://api.example.com  "), { url: "https://api.example.com", configured: true });
});

test("resolveApiUrl falls back to the development address when unset", () => {
  assert.deepStrictEqual(resolveApiUrl(undefined), { url: DEV_FALLBACK_API_URL, configured: false });
  assert.deepStrictEqual(resolveApiUrl(""), { url: DEV_FALLBACK_API_URL, configured: false });
});

test("isLocalHostname recognises loopback, .local and private ranges only", () => {
  for (const h of ["localhost", "127.0.0.1", "192.168.1.20", "10.0.0.5", "172.16.3.4", "mac.local", "app.localhost"]) assert.ok(isLocalHostname(h), h);
  for (const h of ["luvpatel.net", "www.luvpatel.net", "luvportoflio.netlify.app", "172.32.0.1", "8.8.8.8"]) assert.ok(!isLocalHostname(h), h);
});

test("isServiceAvailable: an unconfigured build is only usable on a local host", () => {
  assert.strictEqual(isServiceAvailable(false, "luvpatel.net"), false);
  assert.strictEqual(isServiceAvailable(false, "localhost"), true);
  assert.strictEqual(isServiceAvailable(true, "luvpatel.net"), true);
});
