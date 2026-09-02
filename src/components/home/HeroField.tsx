"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { clamp, lerp } from "@/lib/utils";

/**
 * "Order field": a lattice of short strokes. Each stroke has a chaotic angle
 * (noise) and an ordered angle (horizontal). A scalar order field decides
 * which wins: order grows toward the right/bottom of the hero, sweeps in from
 * the left on load, and blooms around the pointer (or an autonomous scanner
 * when nobody is pointing). Where order is complete, nodes appear.
 *
 * It's the site's thesis drawn literally: complexity resolving into structure.
 * 2D canvas, batched strokes, paused off-screen, static under reduced motion.
 */

const INK = "244,244,242";
const ACCENT = "255,109,59";
const BUCKETS = 8;

function smoothstep(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export function HeroField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const lowPower = coarse || (navigator.hardwareConcurrency ?? 8) <= 4;
    const frameInterval = lowPower ? 1000 / 30 : 0;
    let R = 220;

    let w = 0;
    let h = 0;
    let spacing = 28;
    let cols = 0;
    let rows = 0;
    let cells = new Float32Array(0); // x, y, phase per cell

    // Stroke buckets (quantised alpha) so we stroke ~9 paths per frame, not ~2000.
    const inkBuckets: Float32Array[] = Array.from({ length: BUCKETS }, () => new Float32Array(0));
    const inkCounts = new Int32Array(BUCKETS);
    let accentBucket = new Float32Array(0);
    let accentCount = 0;
    let nodes = new Float32Array(0);
    let nodeCount = 0;

    const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, active: false, last: -1e4 };
    // 0 at the top of the page → 1 once the hero has scrolled ~60% away. Adds order everywhere.
    let scrollOrder = 0;
    const t0 = performance.now();
    let raf = 0;
    let lastFrame = 0;
    let visible = true;
    let pageVisible = !document.hidden;

    function allocate() {
      const n = cols * rows;
      cells = new Float32Array(n * 3);
      let i = 0;
      // Deterministic jitter so the lattice isn't perfectly mechanical.
      let seed = 1337;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          cells[i++] = c * spacing + (rnd() - 0.5) * 2;
          cells[i++] = r * spacing + (rnd() - 0.5) * 2;
          cells[i++] = rnd();
        }
      }
      for (let b = 0; b < BUCKETS; b++) inkBuckets[b] = new Float32Array(n * 4);
      accentBucket = new Float32Array(n * 4);
      nodes = new Float32Array(n * 2);
    }

    function resize() {
      const rect = parent!.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      spacing = w < 640 ? 32 : w < 1024 ? 30 : 27;
      // Bloom radius: fixed on desktop, proportional on small screens so it reads at phone scale.
      R = coarse ? Math.max(150, Math.min(w, h) * 0.42) : 220;
      cols = Math.ceil(w / spacing) + 1;
      rows = Math.ceil(h / spacing) + 1;
      allocate();
      if (reduce) draw(1e4, true);
    }

    function draw(t: number, still: boolean) {
      // Scanner / pointer position.
      if (!still) {
        const idle = t - pointer.last > (coarse ? 4.5 : 2.5);
        if (idle || !pointer.active) {
          pointer.tx = w * (0.5 + 0.4 * Math.sin(t * 0.21));
          pointer.ty = h * (0.52 + 0.3 * Math.cos(t * 0.17 + 1));
        }
        pointer.x = lerp(pointer.x < -1e3 ? pointer.tx : pointer.x, pointer.tx, 0.08);
        pointer.y = lerp(pointer.y < -1e3 ? pointer.ty : pointer.y, pointer.ty, 0.08);
      }

      inkCounts.fill(0);
      accentCount = 0;
      nodeCount = 0;

      const n = cols * rows;
      for (let i = 0; i < n; i++) {
        const x = cells[i * 3];
        const y = cells[i * 3 + 1];
        const phase = cells[i * 3 + 2];
        const nx = x / w;
        const ny = y / h;

        // Base order: the field resolves toward the right and bottom.
        const base = smoothstep(0.02, 0.92, nx * 0.7 + ny * 0.42 - 0.08);
        // Intro sweep from the left over ~2.2s.
        const sweep = still ? 1 : smoothstep(nx - 0.28, nx + 0.04, (t - 0.25) / 2.2);
        let o = base * sweep + scrollOrder * (0.35 + 0.65 * (1 - base));

        if (!still) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            const f = 1 - Math.sqrt(d2) / R;
            o += f * f * 1.1;
          }
        }
        o = clamp(o, 0, 1);
        const e = o * o * (3 - 2 * o);

        // Chaotic angle from cheap spatial-temporal noise; ordered angle is 0.
        const na = Math.sin(x * 0.011 + t * 0.55 + phase * 6.283) * Math.cos(y * 0.013 - t * 0.37 + phase * 3.1) * Math.PI;
        const a = na * (1 - e);
        const len = lerp(spacing * 0.28, spacing * 0.6, e);
        const hx = Math.cos(a) * len * 0.5;
        const hy = Math.sin(a) * len * 0.5;

        if (o > 0.86) {
          const k = accentCount * 4;
          accentBucket[k] = x - hx;
          accentBucket[k + 1] = y - hy;
          accentBucket[k + 2] = x + hx;
          accentBucket[k + 3] = y + hy;
          accentCount++;
          if (o > 0.94) {
            nodes[nodeCount * 2] = x + hx;
            nodes[nodeCount * 2 + 1] = y + hy;
            nodeCount++;
          }
        } else {
          const b = Math.min(BUCKETS - 1, Math.floor(e * BUCKETS));
          const arr = inkBuckets[b];
          const k = inkCounts[b] * 4;
          arr[k] = x - hx;
          arr[k + 1] = y - hy;
          arr[k + 2] = x + hx;
          arr[k + 3] = y + hy;
          inkCounts[b]++;
        }
      }

      ctx!.clearRect(0, 0, w, h);
      ctx!.lineCap = "round";
      ctx!.lineWidth = 1.1;

      for (let b = 0; b < BUCKETS; b++) {
        const count = inkCounts[b];
        if (!count) continue;
        const alpha = lerp(coarse ? 0.1 : 0.07, coarse ? 0.62 : 0.55, (b + 0.5) / BUCKETS);
        ctx!.strokeStyle = `rgba(${INK},${alpha.toFixed(3)})`;
        ctx!.beginPath();
        const arr = inkBuckets[b];
        for (let i = 0; i < count; i++) {
          const k = i * 4;
          ctx!.moveTo(arr[k], arr[k + 1]);
          ctx!.lineTo(arr[k + 2], arr[k + 3]);
        }
        ctx!.stroke();
      }

      if (accentCount) {
        ctx!.strokeStyle = `rgba(${ACCENT},0.85)`;
        ctx!.lineWidth = 1.25;
        ctx!.beginPath();
        for (let i = 0; i < accentCount; i++) {
          const k = i * 4;
          ctx!.moveTo(accentBucket[k], accentBucket[k + 1]);
          ctx!.lineTo(accentBucket[k + 2], accentBucket[k + 3]);
        }
        ctx!.stroke();
      }

      if (nodeCount) {
        ctx!.fillStyle = `rgba(${ACCENT},0.95)`;
        ctx!.beginPath();
        for (let i = 0; i < nodeCount; i++) {
          const x = nodes[i * 2];
          const y = nodes[i * 2 + 1];
          ctx!.rect(x - 1.25, y - 1.25, 2.5, 2.5);
        }
        ctx!.fill();
      }
    }

    function loop(now: number) {
      raf = 0;
      if (!visible || !pageVisible) return;
      if (frameInterval && now - lastFrame < frameInterval) {
        raf = requestAnimationFrame(loop);
        return;
      }
      lastFrame = now;
      draw((now - t0) / 1000, false);
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (reduce || raf) return;
      raf = requestAnimationFrame(loop);
    }

    const onMove = (e: PointerEvent) => {
      const rect = parent!.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      pointer.active = true;
      pointer.last = (performance.now() - t0) / 1000;
    };
    const onLeave = (e: PointerEvent) => {
      // Touch pointers "leave" after every tap; let touches linger until the idle timeout instead.
      if (e.pointerType === "touch") return;
      pointer.active = false;
    };
    // pointermove stops once the browser starts scrolling; touchmove keeps firing (passive).
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const rect = parent!.getBoundingClientRect();
      pointer.tx = t.clientX - rect.left;
      pointer.ty = t.clientY - rect.top;
      pointer.active = true;
      pointer.last = (performance.now() - t0) / 1000;
    };
    const onScroll = () => {
      const rect = parent!.getBoundingClientRect();
      scrollOrder = clamp(-rect.top / (rect.height * 0.6), 0, 1);
    };
    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
    };

    // Pointer events land on the hero's text and buttons (which sit above this
    // layer), so listen on the whole hero section rather than the canvas host.
    const surface: HTMLElement = canvas.closest("section") ?? parent;

    const ro = new ResizeObserver(() => resize());
    ro.observe(parent);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { rootMargin: "80px" },
    );
    io.observe(parent);

    resize();
    surface.addEventListener("pointermove", onMove, { passive: true });
    surface.addEventListener("pointerleave", onLeave);
    surface.addEventListener("touchstart", onTouch, { passive: true });
    surface.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      surface.removeEventListener("pointermove", onMove);
      surface.removeEventListener("pointerleave", onLeave);
      surface.removeEventListener("touchstart", onTouch);
      surface.removeEventListener("touchmove", onTouch);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
