"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { site } from "@/lib/site";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/paths";
import { Wordmark } from "@/components/ui/Wordmark";

function isActive(pathname: string, href: string) {
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Site navigation. Full-width and quiet at the top of the page; compresses
 * into a floating pill once the visitor scrolls. Mobile gets a full-screen
 * menu built on a native <dialog> (inert background, Escape to close).
 */
export function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 28));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Close the menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // The menu only exists below the md breakpoint; if the viewport grows past it
  // while open (rotation, window resize), release it so scrolling isn't left locked.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 48rem)");
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "pointer-events-auto mx-auto flex items-center justify-between",
          "transition-[max-width,margin,padding,background-color,border-color,box-shadow,border-radius] duration-500 ease-out-expo",
          scrolled
            ? "mx-3 mt-3 max-w-[52rem] rounded-full border border-line-2 bg-bg/75 py-1.5 pl-5 pr-2 shadow-float backdrop-blur-xl supports-[backdrop-filter]:bg-bg/60 sm:mx-auto"
            : "mt-0 max-w-[88rem] border border-transparent px-[var(--gutter)] py-5",
        )}
        style={{ willChange: "max-width" }}
      >
        <Wordmark size={scrolled ? "sm" : "md"} />

        {/* Desktop */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <ul className="flex items-center gap-1">
            {site.nav.map((item) => {
              const active = isActive(pathname, item.href);
              const isTools = item.href === "/tools";
              return (
                <li key={item.href} className={cn("relative", isTools && "group")}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex min-h-10 items-center rounded-full px-3.5 text-[0.9rem] font-medium transition-colors",
                      active ? "text-ink" : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span aria-hidden="true" className="absolute inset-x-3.5 -bottom-0.5 h-px bg-ink" />
                    ) : null}
                  </Link>

                  {isTools ? <ToolsFlyout /> : null}
                </li>
              );
            })}
          </ul>
          <Link
            href="/#contact"
            className={cn("btn btn-primary btn-sm ml-2", scrolled ? "" : "btn-sm")}
          >
            Let&apos;s talk
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          className="btn btn-secondary btn-icon md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      <MobileMenu open={open} onClose={() => setOpen(false)} pathname={pathname} />
    </header>
  );
}

/** Hover/focus flyout listing every tool. Enhancement only — the Tools link works on its own. */
function ToolsFlyout() {
  return (
    <div
      className={cn(
        "absolute left-1/2 top-full z-10 w-[22rem] -translate-x-1/2 pt-3",
        "invisible opacity-0 translate-y-1 transition-[opacity,transform,visibility] duration-200 ease-out-quart",
        "group-hover:visible group-hover:translate-y-0 group-hover:opacity-100",
        "group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100",
      )}
    >
      <div className="panel-elevated overflow-hidden p-1.5">
        <ul>
          {tools.map((tool) => {
            const inner = (
              <>
                <span className="dot mt-1.5 shrink-0" style={{ ["--hue" as string]: `var(--color-${tool.hue})` }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[0.9rem] font-medium text-ink">
                    {tool.name}
                    <span className="text-kicker text-[0.6rem] text-ink-4">{tool.category}</span>
                  </span>
                  <span className="mt-0.5 block text-[0.8rem] leading-snug text-ink-3">{tool.tagline}</span>
                </span>
                <ArrowUpRight className="mt-1 size-4 shrink-0 text-ink-4 transition-transform group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-ink" aria-hidden="true" />
              </>
            );
            const className = "group/item flex items-start gap-3 rounded-[var(--radius-md)] px-3 py-2.5 transition-colors hover:bg-white/5";
            return (
              <li key={tool.id}>
                {tool.standalone ? (
                  <a href={withBasePath(tool.href)} className={className}>
                    {inner}
                  </a>
                ) : (
                  <Link href={tool.href} className={className}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mx-1.5 mt-1 border-t border-line pt-2 pb-1">
          <Link href="/tools" className="flex items-center justify-between rounded-[var(--radius-sm)] px-1.5 py-1.5 text-[0.8rem] text-ink-3 transition-colors hover:text-ink">
            All tools <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  // Open synchronously with state; close after the exit animation finishes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      setMounted(true);
      document.documentElement.classList.add("menu-open");
    } else {
      document.documentElement.classList.remove("menu-open");
      if (reduce) {
        setMounted(false);
        if (dialog.open) dialog.close();
      }
    }
  }, [open, reduce]);

  useEffect(() => () => document.documentElement.classList.remove("menu-open"), []);

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <dialog
      ref={dialogRef}
      id="site-menu"
      aria-label="Site menu"
      className="pointer-events-auto m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 text-ink backdrop:bg-bg/80 backdrop:backdrop-blur-md md:hidden"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => setMounted(false)}
    >
      <AnimatePresence
        onExitComplete={() => {
          setMounted(false);
          dialogRef.current?.close();
        }}
      >
        {open && mounted ? (
          <motion.div
            key="menu"
            className="flex h-full flex-col bg-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.22 } }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex items-center justify-between px-[var(--gutter)] py-5">
              <Wordmark onClick={onClose} />
              <button type="button" className="btn btn-secondary btn-icon" onClick={onClose} aria-label="Close menu" autoFocus>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Primary" className="flex-1 overflow-y-auto px-[var(--gutter)] pb-10">
              <ul className="mt-6 flex flex-col">
                {site.nav.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.05 + i * 0.06, ease }}
                    className="border-b border-line"
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className="flex items-baseline justify-between py-4 font-display text-[clamp(2.25rem,9vw,3.25rem)] font-bold leading-none tracking-[-0.04em] text-ink [font-variation-settings:'wdth'_90]"
                    >
                      {item.label}
                      <span className="text-kicker text-ink-4">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.35, ease }}
                className="mt-10"
              >
                <p className="text-kicker text-ink-3">Tools</p>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {tools.map((tool) => {
                    const className =
                      "flex min-h-[4.25rem] flex-col justify-between rounded-[var(--radius-md)] border border-line-2 bg-surface p-3 text-ink transition-colors active:bg-surface-2";
                    const inner = (
                      <>
                        <span className="dot" style={{ ["--hue" as string]: `var(--color-${tool.hue})` }} aria-hidden="true" />
                        <span className="text-[0.95rem] font-medium leading-tight">{tool.name}</span>
                      </>
                    );
                    return (
                      <li key={tool.id}>
                        {tool.standalone ? (
                          <a href={withBasePath(tool.href)} className={className} onClick={onClose}>
                            {inner}
                          </a>
                        ) : (
                          <Link href={tool.href} className={className} onClick={onClose}>
                            {inner}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6"
              >
                <span className="inline-flex items-center gap-2.5 text-sm text-ink-2">
                  <span className="dot dot-live" style={{ ["--hue" as string]: "var(--color-ok)" }} aria-hidden="true" />
                  Available for projects
                </span>
                <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  LinkedIn <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </dialog>
  );
}
