"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { runtimeLabel, tools, type Tool } from "@/lib/tools";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ToolPreview } from "@/components/tools/previews";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/paths";

/**
 * /tools — an index of everything in the lab. On large screens the list
 * drives a sticky live preview; on smaller screens each row carries its own.
 */
export function ToolsRegistry() {
  const [activeId, setActiveId] = useState(tools[0].id);
  const active = tools.find((t) => t.id === activeId) ?? tools[0];

  return (
    <section aria-labelledby="tools-title" className="container-x pt-[calc(var(--nav-h)+2rem)] md:pt-[calc(var(--nav-h)+4rem)]">
      <Reveal>
        <SectionHeading
          level="h1"
          id="tools-title"
          kicker="Luv Labs · 04 tools"
          title={
            <>
              Small tools, <span className="text-ink-3">built properly.</span>
            </>
          }
          lead="Utilities I made because the alternatives were slow, ad-ridden or quietly harvesting data. Free, focused, and yours to use."
        />
      </Reveal>

      <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
        <ol className="border-t border-line lg:col-span-7" onMouseLeave={() => setActiveId(active.id)}>
          {tools.map((tool, i) => (
            <ToolRow key={tool.id} tool={tool} delay={i * 0.05} active={tool.id === activeId} onActivate={() => setActiveId(tool.id)} />
          ))}
        </ol>

        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-28">
            <div data-hue={active.hue} className="panel-elevated relative aspect-[4/3] overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="absolute inset-0 grid place-items-center">
                    <ToolPreview tool={active} className="aspect-[4/3] w-[76%] origin-center scale-[1.32]" />
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-line bg-bg/70 px-5 py-3 text-[0.8rem] backdrop-blur">
                <span className="font-medium text-ink">{active.name}</span>
                <span className="text-kicker text-ink-4">{runtimeLabel[active.runtime]}</span>
              </div>
            </div>
            <p className="mt-4 text-[0.8rem] text-ink-4">Hover a tool to preview it. Every tool is free and none of them track you.</p>
          </div>
        </div>
      </div>

      <Reveal className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm text-ink-3">
        <p>Have an idea for a tool that should exist? I&apos;d like to hear it.</p>
        <Link href="/#contact" className="link-quiet inline-flex min-h-6 items-center gap-1.5">
          Get in touch <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  );
}

function ToolRow({ tool, active, onActivate, delay }: { tool: Tool; active: boolean; onActivate: () => void; delay: number }) {
  const content = (
    <>
      <div className="grid gap-5 py-7 md:grid-cols-12 md:items-center md:gap-6 md:py-8">
        <span className="text-kicker text-ink-4 md:col-span-1">{tool.index}</span>
        <div className="md:col-span-8">
          <h2 className="text-h3 flex items-center gap-3 text-ink transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
            {tool.name}
            {tool.standalone ? <ExternalLink className="size-4 text-ink-4" aria-hidden="true" /> : null}
          </h2>
          <p className="mt-2 max-w-[50ch] text-[0.95rem] leading-relaxed text-ink-2">{tool.tagline}</p>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="chip chip-hue">{tool.category}</span>
            <span className="text-kicker text-ink-4">{runtimeLabel[tool.runtime]}</span>
          </div>
        </div>
        <span className="hidden items-center justify-end gap-2 text-sm font-medium text-ink-2 transition-colors group-hover:text-ink md:col-span-3 md:flex">
          {tool.standalone ? "Open app" : "Open"}
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </span>
      </div>
      {/* Inline preview for narrower layouts */}
      <div data-hue={tool.hue} className="mb-7 overflow-hidden rounded-[var(--radius-md)] border border-line-2 bg-surface lg:hidden">
        <ToolPreview tool={tool} className="h-44 w-full" />
      </div>
    </>
  );

  const className = cn(
    "group block border-b border-line transition-colors focus-visible:-outline-offset-2 focus-visible:rounded-[var(--radius-sm)]",
    active ? "text-ink" : "text-ink-2",
  );

  return (
    <Reveal as="li" delay={delay} amount={0.2} className="relative">
      {active ? (
        <span aria-hidden="true" className="absolute -left-4 top-9 hidden h-8 w-px bg-[var(--hue)] lg:block" style={{ ["--hue" as string]: `var(--color-${tool.hue})` }} />
      ) : null}
      {tool.standalone ? (
        <a href={withBasePath(tool.href)} className={className} onMouseEnter={onActivate} onFocus={onActivate}>
          {content}
        </a>
      ) : (
        <Link href={tool.href} className={className} onMouseEnter={onActivate} onFocus={onActivate}>
          {content}
        </Link>
      )}
    </Reveal>
  );
}
