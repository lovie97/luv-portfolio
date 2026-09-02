/**
 * Tool registry. Everything that lists tools (navigation, /tools, the
 * homepage Web Tools panel, the sitemap) reads from here.
 */
export type ToolHue = "teal" | "sky" | "rose" | "amber";

export interface Tool {
  id: string;
  name: string;
  /** One-line purpose shown in lists. */
  tagline: string;
  /** Longer description used on the tool's own page. */
  description: string;
  category: string;
  href: string;
  hue: ToolHue;
  /** Where the work happens — shown as a small honesty label. */
  runtime: "browser" | "tinyurl" | "backend" | "app";
  /**
   * Standalone apps live outside the Next.js router (served from /public),
   * so they must be linked with a plain anchor rather than <Link>.
   */
  standalone?: boolean;
  /** Short index number, e.g. "01". */
  index: string;
}

export const tools: readonly Tool[] = [
  {
    id: "typewriter",
    index: "01",
    name: "Typewriter",
    tagline: "Typing practice with live coaching, adaptive difficulty and deep reports.",
    description:
      "A timed typing trainer with adaptive difficulty, ghost pacing, error hotspots, daily missions and full performance history — all stored locally in your browser.",
    category: "Training",
    href: "/typewriter/",
    hue: "teal",
    runtime: "app",
    standalone: true,
  },
  {
    id: "url-shortener",
    index: "02",
    name: "URL Shortener",
    tagline: "Turn long links into short ones in a single step.",
    description:
      "Paste a long URL, get a short TinyURL back. Recent links are kept in this browser only — nothing is tracked.",
    category: "Utility",
    href: "/tools/url-shortener",
    hue: "sky",
    runtime: "tinyurl",
  },
  {
    id: "youtube-downloader",
    index: "03",
    name: "YouTube Downloader",
    tagline: "Save a video as MP4 or just its audio as MP3.",
    description:
      "Fetch a video's details, pick video or audio, and download. Some videos are unavailable due to YouTube restrictions.",
    category: "Media",
    href: "/tools/youtube-downloader",
    hue: "rose",
    runtime: "backend",
  },
  {
    id: "audio-editor",
    index: "04",
    name: "Audio Studio",
    tagline: "Trim, cut and fade audio without leaving the browser.",
    description:
      "Drop in WAV, MP3, OGG, FLAC or M4A. Select a region on the waveform to trim or cut, apply fades, undo freely and export a clean WAV. Nothing is uploaded.",
    category: "Media",
    href: "/tools/audio-editor",
    hue: "amber",
    runtime: "browser",
  },
];

export const runtimeLabel: Record<Tool["runtime"], string> = {
  browser: "Runs entirely in your browser",
  tinyurl: "Uses the TinyURL API",
  backend: "Uses a small download service",
  app: "Standalone app · saves progress locally",
};

export function getTool(id: string): Tool {
  const tool = tools.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}
