"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { PhoneCall } from "lucide-react";
import { cn } from "@/lib/utils";

const BARS = Array.from({ length: 30 }, (_, i) => i);
const STEPS = ["Answer", "Qualify", "Hand off"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** AI Voice Agents: a live call card with a breathing waveform. */
export function VoiceVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-5% 0px" });
  const reduce = useReducedMotion();
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setSeconds((s) => (s + 1) % 3600), 1000);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  return (
    <div ref={ref} className="relative flex h-full min-h-[22rem] w-full items-center justify-center overflow-hidden p-5 sm:min-h-[24rem] sm:p-10" aria-hidden="true">
      {/* Rings */}
      <div className={cn("motion-loop pointer-events-none absolute inset-0 flex items-center justify-center", !inView && "[&_*]:[animation-play-state:paused]")}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="absolute size-[22rem] rounded-full border border-[var(--hue)] opacity-0 [animation:glyph-ping_6s_var(--ease-out-quart)_infinite]"
            style={{ animationDelay: `${i * 2}s` }}
          />
        ))}
      </div>

      <div className={cn("motion-loop relative w-full max-w-[24rem] rounded-[var(--radius-lg)] border border-line-2 bg-bg/80 p-5 shadow-pop backdrop-blur", !inView && "[&_*]:[animation-play-state:paused]")}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2.5 text-sm font-medium text-ink">
            <span className="grid size-8 place-items-center rounded-full bg-[color-mix(in_oklab,var(--hue)_18%,transparent)] text-[var(--hue)]">
              <PhoneCall className="size-3.5" />
            </span>
            Live call
          </span>
          <span className="font-mono text-sm tabular-nums text-ink-2">
            {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
          </span>
        </div>

        <div className="mt-6 flex h-16 items-center justify-center gap-[3px]">
          {BARS.map((i) => (
            <span
              key={i}
              className="w-[3px] flex-none rounded-full bg-[var(--hue)] [animation:eq-bar_1.15s_var(--ease-in-out)_infinite]"
              style={{
                height: `${(28 + Math.abs(Math.sin(i * 0.7)) * 72).toFixed(2)}%`,
                animationDelay: `${((i % 6) * 0.11 + (i % 4) * 0.06).toFixed(2)}s`,
                opacity: Number((0.45 + ((i * 3) % 5) * 0.11).toFixed(2)),
              }}
            />
          ))}
        </div>

        <ul className="mt-6 space-y-3 font-mono text-[0.7rem]">
          <li className="grid grid-cols-[3.5rem_1fr] items-center gap-3 text-ink-3 [animation:turn-a_5s_ease_infinite]">
            <span>caller</span>
            <span className="flex gap-1">
              <span className="h-1.5 w-[42%] rounded-full bg-ink-3" />
              <span className="h-1.5 w-[18%] rounded-full bg-ink-3" />
            </span>
          </li>
          <li className="grid grid-cols-[3.5rem_1fr] items-center gap-3 text-ink-2 [animation:turn-b_5s_ease_infinite]">
            <span className="text-[var(--hue)]">agent</span>
            <span className="flex gap-1">
              <span className="h-1.5 w-[30%] rounded-full bg-[var(--hue)]" />
              <span className="h-1.5 w-[36%] rounded-full bg-[var(--hue)]" />
              <span className="h-1.5 w-[12%] rounded-full bg-[var(--hue)]" />
            </span>
          </li>
        </ul>

        <ol className="mt-6 flex items-center gap-2 border-t border-line pt-4">
          {STEPS.map((step, i) => (
            <li key={step} className="flex flex-1 items-center gap-2 font-mono text-[0.68rem] text-ink-3">
              <span className="size-1.5 rounded-full bg-[var(--hue)] [animation:glyph-blink_5s_ease_infinite]" style={{ animationDelay: `${i * 1.6}s` }} />
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
