"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { tools } from "@/lib/tools";
import { Wordmark } from "@/components/ui/Wordmark";
import { withBasePath } from "@/lib/paths";

/** `year` is passed from the server layout so the build-time value never mismatches on hydration. */
export function SiteFooter({ year }: { year: number }) {
  return (
    <footer className="container-x relative mt-28 pb-8 pt-12 sm:mt-36">
      <div className="hairline" />
      <div className="grid grid-cols-1 gap-10 pt-12 xs:grid-cols-2 lg:grid-cols-12">
        <div className="xs:col-span-2 lg:col-span-5">
          <Wordmark size="lg" />
          <p className="mt-4 max-w-[34ch] text-[0.95rem] leading-relaxed text-ink-3">
            Software engineer. I turn complex problems into systems that run quietly in the background.
          </p>
          <a
            href={site.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="link-quiet mt-6 inline-flex min-h-6 items-center gap-1.5 text-sm"
          >
            LinkedIn <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        <nav aria-label="Footer" className="lg:col-span-3">
          <p className="text-kicker text-ink-4">Navigate</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-quiet inline-flex min-h-6 items-center text-[0.95rem]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-4">
          <p className="text-kicker text-ink-4">Tools</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {tools.map((tool) => (
              <li key={tool.id}>
                {tool.standalone ? (
                  <a href={withBasePath(tool.href)} className="link-quiet inline-flex min-h-6 items-center gap-2 text-[0.95rem]">
                    <span className="dot" style={{ ["--hue" as string]: `var(--color-${tool.hue})`, boxShadow: "none", width: 6, height: 6 }} aria-hidden="true" />
                    {tool.name}
                  </a>
                ) : (
                  <Link href={tool.href} className="link-quiet inline-flex min-h-6 items-center gap-2 text-[0.95rem]">
                    <span className="dot" style={{ ["--hue" as string]: `var(--color-${tool.hue})`, boxShadow: "none", width: 6, height: 6 }} aria-hidden="true" />
                    {tool.name}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[0.8rem] text-ink-4">
        <p>
          © {year} {site.name}. Designed and built by hand.
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
          className="link-quiet inline-flex min-h-6 items-center gap-1.5"
        >
          Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
