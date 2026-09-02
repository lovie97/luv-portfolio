"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, Music, Search, Video, X, Youtube } from "lucide-react";
import { getTool } from "@/lib/tools";
import { formatBytes, formatClock, isYoutubeUrl, safeFilename } from "@/lib/format";
import { isServiceAvailable, resolveApiUrl } from "@/lib/downloader";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/utils";

/**
 * Backend base URL. Baked in at build time from NEXT_PUBLIC_API_URL; without
 * it the code falls back to the repository's local-development address, and
 * the UI reports the service as not connected on any non-local host.
 */
const { url: API_URL, configured: API_CONFIGURED } = resolveApiUrl(process.env.NEXT_PUBLIC_API_URL);

type Format = "mp4" | "mp3";

interface VideoInfo {
  title: string;
  thumbnail: string;
  duration: number;
  author: string;
}

interface DownloadState {
  received: number;
  total: number;
}

const FORMATS: { id: Format; label: string; hint: string; icon: typeof Video }[] = [
  { id: "mp4", label: "MP4", hint: "Video", icon: Video },
  { id: "mp3", label: "MP3", hint: "Audio only", icon: Music },
];

/** How long to wait for the service to answer before giving up. */
const INFO_TIMEOUT_MS = 25_000;
/** Downloads take time to start (the service fetches from YouTube first); wait for headers only. */
const DOWNLOAD_START_TIMEOUT_MS = 90_000;

class TimeoutError extends Error {}

/**
 * fetch() that aborts if response headers haven't arrived within `ms`.
 * Body streaming afterwards is not time-limited.
 */
async function fetchWithTimeout(input: string, init: RequestInit, ms: number, external?: AbortController) {
  const controller = external ?? new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, ms);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    if (timedOut) throw new TimeoutError("timeout");
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

function describeError(err: unknown, fallback: string) {
  if (err instanceof TimeoutError) {
    return "The download service didn't answer in time. It may be asleep or overloaded — try again in a minute.";
  }
  if (err instanceof DOMException && err.name === "AbortError") return null;
  if (err instanceof TypeError) {
    return "Couldn't reach the download service. It may be offline or waking up — try again in a minute.";
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function YoutubeDownloader() {
  const tool = getTool("youtube-downloader");

  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<Format>("mp4");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<DownloadState | null>(null);
  const [done, setDone] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** null until mounted (hostname is only known on the client). */
  const [serviceAvailable, setServiceAvailable] = useState<boolean | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setServiceAvailable(isServiceAvailable(API_CONFIGURED, window.location.hostname));
  }, []);
  // Synchronous guards: React state alone can't stop a second click that lands before re-render.
  const fetchingRef = useRef(false);
  const downloadingRef = useRef(false);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fetchingRef.current || serviceAvailable === false) return;
    setError(null);
    setDone(false);
    const candidate = url.trim();
    if (!isYoutubeUrl(candidate)) {
      setError("That doesn't look like a YouTube link. Paste a youtube.com or youtu.be address.");
      return;
    }
    fetchingRef.current = true;
    setLoading(true);
    setVideoInfo(null);

    try {
      const response = await fetchWithTimeout(
        `${API_URL}/api/info`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: candidate }),
        },
        INFO_TIMEOUT_MS,
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `The service returned an error (${response.status}).`);
      }
      const data = await response.json();
      setVideoInfo({ title: data.title, thumbnail: data.thumbnail, duration: data.duration, author: data.uploader });
    } catch (err) {
      setError(describeError(err, "Failed to fetch video info."));
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!videoInfo || downloadingRef.current) return;
    downloadingRef.current = true;
    setError(null);
    setDone(false);
    setDownloading(true);
    setProgress({ received: 0, total: 0 });
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetchWithTimeout(
        `${API_URL}/api/download`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim(), formatId: format === "mp3" ? "bestaudio" : "best" }),
        },
        DOWNLOAD_START_TIMEOUT_MS,
        controller,
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `The service returned an error (${response.status}).`);
      }

      // Stream the body so we can show real progress when Content-Length is known.
      let blob: Blob;
      const total = Number(response.headers.get("content-length")) || 0;
      if (response.body) {
        const reader = response.body.getReader();
        const chunks: Uint8Array[] = [];
        let received = 0;
        for (;;) {
          const { done: finished, value } = await reader.read();
          if (finished) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            setProgress({ received, total });
          }
        }
        blob = new Blob(chunks as BlobPart[], { type: response.headers.get("content-type") || undefined });
      } else {
        blob = await response.blob();
      }

      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = safeFilename(videoInfo.title, format === "mp3" ? "mp3" : "mp4");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
      setDone(true);
    } catch (err) {
      const message = describeError(err, "Download failed.");
      if (message) setError(message);
    } finally {
      downloadingRef.current = false;
      setDownloading(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const cancelDownload = () => abortRef.current?.abort();

  const percent = progress && progress.total > 0 ? Math.min(100, Math.round((progress.received / progress.total) * 100)) : null;

  return (
    <ToolShell tool={tool}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <form onSubmit={handleFetch} className="panel-elevated p-5 sm:p-7" noValidate aria-describedby={serviceAvailable === false ? "service-offline" : undefined}>
            {serviceAvailable === false ? (
              <Notice tone="warn" title="The downloader is temporarily offline" className="mb-5" role="status">
                <span id="service-offline">The download service hasn&apos;t been connected to this deployment yet, so fetching and downloading are paused. The rest of the site works normally.</span>
              </Notice>
            ) : null}
            <label htmlFor="yt-url" className="field-label">
              YouTube URL
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Youtube className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-4" aria-hidden="true" />
                <input
                  id="yt-url"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="https://youtube.com/watch?v=…"
                  className="input pl-11 font-mono text-[0.95rem]"
                  aria-invalid={error ? true : undefined}
                  disabled={serviceAvailable === false}
                />
              </div>
              <Button type="submit" variant="hue" size="lg" loading={loading} disabled={!url.trim() || downloading || serviceAvailable === false} icon={<Search className="size-4" aria-hidden="true" />}>
                {loading ? "Fetching" : "Fetch details"}
              </Button>
            </div>

            <fieldset className="mt-6">
              <legend className="field-label">Format</legend>
              <div role="radiogroup" aria-label="Format" className="grid grid-cols-2 gap-2 sm:max-w-sm">
                {FORMATS.map((f) => (
                  <label
                    key={f.id}
                    className={cn(
                      "ctl min-h-[3.25rem] cursor-pointer justify-start gap-3 px-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--hue)]",
                      format === f.id && "is-active",
                    )}
                  >
                    <input
                      type="radio"
                      name="format"
                      value={f.id}
                      checked={format === f.id}
                      onChange={() => setFormat(f.id)}
                      className="visually-hidden"
                      disabled={downloading}
                    />
                    <f.icon className={cn("size-4", format === f.id ? "text-[var(--hue)]" : "text-ink-3")} aria-hidden="true" />
                    <span className="flex flex-col items-start leading-tight">
                      <span className="text-[0.9rem] font-semibold">{f.label}</span>
                      <span className="text-[0.72rem] text-ink-3">{f.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <AnimatePresence>
              {error ? (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5">
                  <Notice tone="error">{error}</Notice>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </form>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="panel mt-5 flex gap-5 p-5 sm:p-6" aria-hidden="true">
                <div className="aspect-video w-40 shrink-0 animate-pulse rounded-[var(--radius-sm)] bg-surface-3 sm:w-56" />
                <div className="flex flex-1 flex-col gap-3 py-1">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-surface-3" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-surface-3" />
                  <div className="mt-auto h-10 w-40 animate-pulse rounded-full bg-surface-3" />
                </div>
              </motion.div>
            ) : videoInfo ? (
              <motion.div
                key={videoInfo.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="panel-elevated mt-5 overflow-hidden"
              >
                <div className="grid gap-5 p-5 sm:grid-cols-[14rem_1fr] sm:p-6">
                  <div className="relative overflow-hidden rounded-[var(--radius-sm)] border border-line-2 bg-bg">
                    {/* Thumbnail comes from YouTube's CDN; images are unoptimized in this static build. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={videoInfo.thumbnail} alt="" className="aspect-video w-full object-cover" loading="lazy" />
                    <span className="absolute bottom-2 right-2 rounded-[4px] bg-bg/85 px-1.5 py-0.5 font-mono text-[0.7rem] text-ink">
                      {formatClock(videoInfo.duration)}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <h2 className="text-h4 line-clamp-2 text-ink">{videoInfo.title}</h2>
                    <p className="mt-1.5 text-sm text-ink-3">{videoInfo.author}</p>

                    <div className="mt-auto pt-5">
                      {downloading ? (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between font-mono text-[0.75rem] text-ink-3">
                            <span>{percent === null ? "Preparing download…" : `Downloading · ${percent}%`}</span>
                            <span>
                              {progress && progress.received > 0 ? formatBytes(progress.received) : ""}
                              {progress && progress.total > 0 ? ` / ${formatBytes(progress.total)}` : ""}
                            </span>
                          </div>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-line-2"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={percent ?? undefined}
                            aria-valuetext={percent === null ? "Preparing" : `${percent}%`}
                          >
                            {percent === null ? (
                              <div className="motion-loop h-full w-1/3 rounded-full bg-[var(--hue)] [animation:indeterminate_1.4s_var(--ease-in-out)_infinite]" />
                            ) : (
                              <div className="h-full rounded-full bg-[var(--hue)] transition-[width] duration-200" style={{ width: `${percent}%` }} />
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[0.75rem] text-ink-4">The service fetches from YouTube first, so this can take 10–30 seconds to start.</p>
                            <Button variant="ghost" size="sm" onClick={cancelDownload} icon={<X className="size-4" aria-hidden="true" />}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3">
                          <Button variant="hue" size="lg" onClick={handleDownload} icon={<Download className="size-4" aria-hidden="true" />}>
                            Download {format.toUpperCase()}
                          </Button>
                          {done ? (
                            <span className="inline-flex items-center gap-1.5 text-sm text-ok" role="status">
                              <Check className="size-4" aria-hidden="true" /> Saved to your downloads
                            </span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-5">
          <div className="border-b border-line pb-4">
            <h2 className="text-h4 text-ink">How it works</h2>
          </div>
          <ol className="mt-5 space-y-5 text-[0.9rem] leading-relaxed text-ink-2">
            {[
              ["Paste", "Drop in a YouTube link and fetch the video's title, channel and length."],
              ["Choose", "MP4 keeps the video (up to 720p). MP3 grabs the best audio stream on its own."],
              ["Download", "The file streams through a small download service and saves straight to your device."],
            ].map(([step, text], i) => (
              <li key={step} className="grid grid-cols-[2rem_1fr] gap-3">
                <span className="text-kicker pt-1 text-ink-4">0{i + 1}</span>
                <span>
                  <span className="font-medium text-ink">{step}. </span>
                  {text}
                </span>
              </li>
            ))}
          </ol>
          <Notice tone="warn" className="mt-8">
            Some videos can&apos;t be downloaded — YouTube blocks music, age-restricted and private content.
          </Notice>
        </aside>
      </div>
    </ToolShell>
  );
}
