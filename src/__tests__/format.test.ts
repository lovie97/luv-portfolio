import { test } from "node:test";
import assert from "node:assert";
import { displayUrl, formatBytes, formatClock, isHttpUrl, isYoutubeUrl, safeFilename, formatRelativeDate } from "../lib/format";

test("formatClock", () => {
  assert.strictEqual(formatClock(0), "0:00");
  assert.strictEqual(formatClock(65), "1:05");
  assert.strictEqual(formatClock(3725), "1:02:05");
  assert.strictEqual(formatClock(59.9), "0:59");
  assert.strictEqual(formatClock(null), "--:--");
  assert.strictEqual(formatClock(NaN), "--:--");
});

test("formatBytes", () => {
  assert.strictEqual(formatBytes(0), "0 B");
  assert.strictEqual(formatBytes(512), "512 B");
  assert.strictEqual(formatBytes(1536), "1.5 KB");
  assert.strictEqual(formatBytes(5 * 1024 * 1024), "5.0 MB");
});

test("isHttpUrl accepts only absolute http(s) URLs", () => {
  assert.ok(isHttpUrl("https://example.com/path?x=1"));
  assert.ok(isHttpUrl("  http://example.com  "));
  assert.ok(!isHttpUrl("example.com"));
  assert.ok(!isHttpUrl("ftp://example.com"));
  assert.ok(!isHttpUrl("javascript:alert(1)"));
  assert.ok(!isHttpUrl(""));
});

test("isYoutubeUrl mirrors the backend check", () => {
  assert.ok(isYoutubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"));
  assert.ok(isYoutubeUrl("https://youtu.be/dQw4w9WgXcQ"));
  assert.ok(isYoutubeUrl("youtube.com/shorts/abc"));
  assert.ok(isYoutubeUrl("https://m.youtube.com/watch?v=abc"));
  assert.ok(!isYoutubeUrl("https://vimeo.com/123"));
  assert.ok(!isYoutubeUrl("https://youtube.com/"));
});

test("safeFilename", () => {
  assert.strictEqual(safeFilename("Hello, World! (2026)", "mp4"), "Hello_World_2026.mp4");
  assert.strictEqual(safeFilename("???", "mp3"), "download.mp3");
});

test("displayUrl strips scheme and truncates", () => {
  assert.strictEqual(displayUrl("https://example.com/"), "example.com");
  assert.strictEqual(displayUrl("https://example.com/a/b?c=1"), "example.com/a/b?c=1");
  assert.strictEqual(displayUrl("https://example.com/" + "x".repeat(100), 20).length, 20);
  assert.strictEqual(displayUrl("not a url"), "not a url");
});

test("formatRelativeDate", () => {
  const now = 1_000_000_000_000;
  assert.strictEqual(formatRelativeDate(now - 10_000, now), "just now");
  assert.strictEqual(formatRelativeDate(now - 5 * 60_000, now), "5 min ago");
  assert.strictEqual(formatRelativeDate(now - 3 * 3_600_000, now), "3 h ago");
});
