"use client";

import { useEffect } from "react";

/**
 * Cold loads with a #hash: browsers jump to the target before web fonts and
 * client code have settled, and the page can shift afterwards, leaving the
 * target misplaced (observed intermittently in WebKit). Once fonts are ready
 * and scrolling has come to rest, re-align the target — only if it drifted and
 * only if the visitor hasn't started scrolling themselves.
 */
export function HashAnchorFix() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    const opts: AddEventListenerOptions = { passive: true, once: true };
    window.addEventListener("wheel", cancel, opts);
    window.addEventListener("touchstart", cancel, opts);
    window.addEventListener("keydown", cancel, { once: true });

    const settle = async () => {
      try {
        await document.fonts.ready;
      } catch {
        /* fonts API unavailable — fall through */
      }
      // Wait for any in-flight (smooth) scroll to come to rest.
      let last = window.scrollY;
      for (let i = 0; i < 16 && !cancelled; i++) {
        await new Promise((r) => setTimeout(r, 150));
        if (Math.abs(window.scrollY - last) < 0.5) break;
        last = window.scrollY;
      }
      if (cancelled) return;
      const el = document.getElementById(id);
      if (!el) return;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(el.getBoundingClientRect().top - margin) > 8) {
        el.scrollIntoView({ block: "start", behavior: "auto" });
      }
    };
    void settle();

    return () => {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, []);

  return null;
}
