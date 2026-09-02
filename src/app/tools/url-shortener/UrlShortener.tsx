"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ExternalLink, Link2, Scissors, Trash2, RotateCcw } from "lucide-react";
import { getTool } from "@/lib/tools";
import { displayUrl, formatRelativeDate, isHttpUrl } from "@/lib/format";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/utils";

interface ShortenedLink {
  shortUrl: string;
  originalUrl: string;
  createdAt: number;
}

const STORAGE_KEY = "shortened-links";
const HISTORY_LIMIT = 20;

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for non-secure contexts.
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }
}

export function UrlShortener() {
  const tool = getTool("url-shortener");

  const [url, setUrl] = useState("");
  const [shortened, setShortened] = useState<ShortenedLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ShortenedLink[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const inFlight = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      setHistory([]);
    }
    setHydrated(true);
  }, []);

  const persist = (next: ShortenedLink[]) => {
    setHistory(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — history is a convenience only */
    }
  };

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    setError(null);
    const candidate = url.trim();
    if (!isHttpUrl(candidate)) {
      setError("Enter a full web address, including https://");
      return;
    }
    inFlight.current = true;
    setLoading(true);
    setShortened(null);

    try {
      const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(candidate)}`);
      if (!response.ok) throw new Error("Failed to shorten URL");
      const shortUrl = (await response.text()).trim();
      if (!shortUrl || shortUrl.startsWith("Error") || !shortUrl.includes("tinyurl.com")) {
        throw new Error("URL shortening failed");
      }
      const link: ShortenedLink = { shortUrl, originalUrl: candidate, createdAt: Date.now() };
      setShortened(link);
      persist([link, ...history.slice(0, HISTORY_LIMIT - 1)]);
      setUrl("");
    } catch {
      setError("TinyURL didn't return a short link. Check the address and try again.");
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  };

  const copyResult = async (text: string) => {
    await copyText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const copyHistory = async (text: string, index: number) => {
    await copyText(text);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const deleteLink = (index: number) => persist(history.filter((_, i) => i !== index));
  const clearHistory = () => persist([]);

  return (
    <ToolShell tool={tool}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <form onSubmit={handleShorten} className="panel-elevated p-5 sm:p-7" noValidate>
            <label htmlFor="long-url" className="field-label">
              Long URL
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-4" aria-hidden="true" />
                <input
                  id="long-url"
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
                  placeholder="https://example.com/a/very/long/path?with=parameters"
                  aria-describedby="long-url-hint"
                  aria-invalid={error ? true : undefined}
                  className="input pl-11 font-mono text-[0.95rem]"
                />
              </div>
              <Button type="submit" variant="hue" size="lg" loading={loading} disabled={!url.trim()} icon={<Scissors className="size-4" aria-hidden="true" />}>
                {loading ? "Shortening" : "Shorten"}
              </Button>
            </div>
            <p id="long-url-hint" className="mt-3 text-[0.8rem] text-ink-4">
              Works with any public http(s) link. The short link is created by TinyURL and never expires.
            </p>
            <AnimatePresence>
              {error ? (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
                  <Notice tone="error">{error}</Notice>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </form>

          <AnimatePresence mode="wait">
            {shortened ? (
              <motion.div
                key={shortened.shortUrl}
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 overflow-hidden rounded-[var(--radius-lg)] border border-[color-mix(in_oklab,var(--hue)_45%,transparent)] bg-[color-mix(in_oklab,var(--hue)_7%,var(--color-surface))]"
                role="status"
              >
                <div className="p-5 sm:p-7">
                  <p className="text-kicker text-[var(--hue)]">Short link ready</p>
                  <a
                    href={shortened.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block break-all font-mono text-[clamp(1.25rem,1rem+1.6vw,2rem)] font-medium leading-tight tracking-tight text-ink hover:text-[var(--hue)]"
                  >
                    {shortened.shortUrl.replace(/^https?:\/\//, "")}
                  </a>
                  <p className="mt-2 truncate text-[0.8rem] text-ink-3">
                    <span aria-hidden="true">→ </span>
                    {displayUrl(shortened.originalUrl, 80)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-line/60 px-5 py-4 sm:px-7">
                  <Button
                    variant="hue"
                    onClick={() => copyResult(shortened.shortUrl)}
                    icon={<Copy className="size-4" aria-hidden="true" />}
                    success={copied}
                    successLabel={
                      <span className="inline-flex items-center gap-2">
                        <Check className="size-4" aria-hidden="true" /> Copied
                      </span>
                    }
                  >
                    Copy link
                  </Button>
                  <Button href={shortened.shortUrl} variant="secondary" iconRight={<ExternalLink className="size-4" aria-hidden="true" />}>
                    Open
                  </Button>
                  <Button variant="ghost" onClick={() => setShortened(null)} icon={<RotateCcw className="size-4" aria-hidden="true" />}>
                    Shorten another
                  </Button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-5" aria-labelledby="history-title">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <h2 id="history-title" className="text-h4 text-ink">
                Recent links
              </h2>
              <p className="mt-1 text-[0.8rem] text-ink-4">Stored only in this browser.</p>
            </div>
            {history.length > 0 ? (
              <button type="button" onClick={clearHistory} className="link-quiet text-[0.8rem]">
                Clear all
              </button>
            ) : null}
          </div>

          {!hydrated ? null : history.length === 0 ? (
            <div className="mt-6 rounded-[var(--radius-md)] border border-dashed border-line-2 p-6 text-center">
              <Link2 className="mx-auto size-5 text-ink-4" aria-hidden="true" />
              <p className="mt-3 text-sm text-ink-3">Nothing yet. Links you shorten will show up here.</p>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              <AnimatePresence initial={false}>
                {history.map((link, i) => (
                  <motion.li
                    key={`${link.shortUrl}-${link.createdAt}`}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-start justify-between gap-3 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <a href={link.shortUrl} target="_blank" rel="noopener noreferrer" className="block truncate font-mono text-[0.95rem] text-ink hover:text-[var(--hue)]">
                        {link.shortUrl.replace(/^https?:\/\//, "")}
                      </a>
                      <p className="mt-0.5 truncate text-[0.78rem] text-ink-3">{displayUrl(link.originalUrl, 60)}</p>
                      <p className="mt-1 text-[0.7rem] text-ink-4">{formatRelativeDate(link.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyHistory(link.shortUrl, i)}
                        className={cn("ctl", copiedIndex === i && "is-active")}
                        aria-label={copiedIndex === i ? "Copied" : `Copy ${link.shortUrl}`}
                      >
                        {copiedIndex === i ? <Check className="size-4 text-ok" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                      </button>
                      <a href={link.shortUrl} target="_blank" rel="noopener noreferrer" className="ctl" aria-label={`Open ${link.shortUrl}`}>
                        <ExternalLink className="size-4" aria-hidden="true" />
                      </a>
                      <button type="button" onClick={() => deleteLink(i)} className="ctl ctl-danger" aria-label={`Delete ${link.shortUrl} from history`}>
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
