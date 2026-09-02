/**
 * Formatting + validation helpers shared by the tools.
 */

/** 125 -> "2:05", 3725 -> "1:02:05" */
export function formatClock(totalSeconds: number | null | undefined): string {
  if (totalSeconds == null || !Number.isFinite(totalSeconds) || totalSeconds < 0) return "--:--";
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

/** 1536 -> "1.5 KB", 5_242_880 -> "5.0 MB" */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** i;
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Accepts only absolute http(s) URLs. */
export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Mirrors the backend's YouTube URL check so we can fail fast client-side. */
export function isYoutubeUrl(value: string): boolean {
  return /^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/.+$/.test(value.trim());
}

/** Strips a URL down to a readable host + path for compact display. */
export function displayUrl(value: string, max = 64): string {
  let text = value;
  try {
    const u = new URL(value);
    text = `${u.host}${u.pathname === "/" ? "" : u.pathname}${u.search}`;
  } catch {
    /* keep raw */
  }
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Makes a filesystem-safe filename from a title (mirrors the backend rule). */
export function safeFilename(title: string, ext: string): string {
  const base = title.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "") || "download";
  return `${base}.${ext}`;
}

export function formatRelativeDate(ts: number, now = Date.now()): string {
  const diff = now - ts;
  const min = 60_000;
  if (diff < min) return "just now";
  if (diff < 60 * min) return `${Math.floor(diff / min)} min ago`;
  if (diff < 24 * 60 * min) return `${Math.floor(diff / (60 * min))} h ago`;
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
