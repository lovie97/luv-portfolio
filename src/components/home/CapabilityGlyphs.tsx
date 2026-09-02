import { cn } from "@/lib/utils";

/**
 * Small, self-contained diagrams — one per capability. Pure SVG + CSS
 * keyframes (transform/opacity only). Each root carries `motion-loop` so the
 * global reduced-motion rule pauses it, and a `paused` flag lets the parent
 * stop it while off-screen.
 */

interface GlyphProps {
  active: boolean;
  className?: string;
}

const base = "h-full w-full overflow-visible text-ink";

function wrap(active: boolean, className?: string) {
  return cn("motion-loop", base, !active && "[&_*]:[animation-play-state:paused]", className);
}

/** 01 · Web applications — an interface assembling itself. */
export function WebAppGlyph({ active, className }: GlyphProps) {
  return (
    <svg viewBox="0 0 220 96" className={wrap(active, className)} aria-hidden="true">
      <rect x="1" y="1" width="218" height="94" rx="8" className="fill-surface-2 stroke-line-2" />
      <rect x="1" y="1" width="218" height="18" rx="8" className="fill-surface-3" />
      <circle cx="13" cy="10" r="2.5" className="fill-ink-4" />
      <circle cx="22" cy="10" r="2.5" className="fill-ink-4" />
      <circle cx="31" cy="10" r="2.5" className="fill-ink-4" />
      {[
        { x: 12, y: 30, w: 60, h: 54, d: 0 },
        { x: 80, y: 30, w: 128, h: 22, d: 0.5 },
        { x: 80, y: 60, w: 60, h: 24, d: 1 },
        { x: 148, y: 60, w: 60, h: 24, d: 1.5 },
      ].map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          rx="4"
          className={cn("fill-ink/[0.06] stroke-line-3", "[transform-box:fill-box] origin-center [animation:glyph-assemble_5.5s_var(--ease-out-expo)_infinite]")}
          style={{ animationDelay: `${b.d}s` }}
        />
      ))}
      <rect x="20" y="40" width="34" height="6" rx="3" className="fill-[var(--hue)] [animation:glyph-fade_5.5s_ease_infinite]" style={{ animationDelay: "1.9s" }} />
      <rect x="20" y="52" width="44" height="4" rx="2" className="fill-ink-4 [animation:glyph-fade_5.5s_ease_infinite]" style={{ animationDelay: "2.1s" }} />
      <rect x="20" y="60" width="28" height="4" rx="2" className="fill-ink-4 [animation:glyph-fade_5.5s_ease_infinite]" style={{ animationDelay: "2.3s" }} />
    </svg>
  );
}

/** 02 · AI systems & agents — an orchestrator dispatching to agents. */
export function AgentsGlyph({ active, className }: GlyphProps) {
  const agents = [18, 48, 78];
  return (
    <svg viewBox="0 0 220 96" className={wrap(active, className)} aria-hidden="true">
      <rect x="10" y="30" width="56" height="36" rx="8" className="fill-surface-2 stroke-line-3" />
      <circle cx="38" cy="48" r="5" className="fill-[var(--hue)]" />
      <circle cx="38" cy="48" r="10" className="fill-none stroke-[var(--hue)] [transform-box:fill-box] origin-center [animation:glyph-ping_2.4s_var(--ease-out-quart)_infinite]" />
      {agents.map((y, i) => (
        <g key={y}>
          <path d={`M66 48 C 110 48, 120 ${y}, 160 ${y}`} className="fill-none stroke-line-3" />
          <rect x="160" y={y - 12} width="50" height="24" rx="6" className="fill-surface-2 stroke-line-2" />
          <rect x="168" y={y - 2.5} width="22" height="5" rx="2.5" className="fill-ink-4" />
          <circle cx="200" cy={y} r="2.5" className="fill-[var(--hue)] [animation:glyph-blink_2.4s_ease_infinite]" style={{ animationDelay: `${0.5 + i * 0.8}s` }} />
          <circle r="2.6" className="fill-[var(--hue)]" style={{ offsetPath: `path("M66 48 C 110 48, 120 ${y}, 160 ${y}")`, animation: `packet 2.4s var(--ease-in-out) infinite`, animationDelay: `${i * 0.8}s` } as React.CSSProperties} />
        </g>
      ))}
    </svg>
  );
}

/** 03 · Voice agents — a live conversation. */
export function VoiceGlyph({ active, className }: GlyphProps) {
  const bars = Array.from({ length: 26 }, (_, i) => i);
  return (
    <svg viewBox="0 0 220 96" className={wrap(active, className)} aria-hidden="true">
      <rect x="1" y="1" width="218" height="94" rx="8" className="fill-surface-2 stroke-line-2" />
      <circle cx="16" cy="16" r="3" className="fill-[var(--hue)] [animation:glyph-blink_1.6s_ease_infinite]" />
      <rect x="24" y="14" width="30" height="4" rx="2" className="fill-ink-4" />
      <rect x="166" y="14" width="40" height="4" rx="2" className="fill-ink-4" />
      {bars.map((i) => (
        <rect
          key={i}
          x={16 + i * 7.3}
          y="38"
          width="3.4"
          height="30"
          rx="1.7"
          className="fill-[var(--hue)] [transform-box:fill-box] origin-center [animation:eq-bar_1.1s_var(--ease-in-out)_infinite]"
          style={{ animationDelay: `${((i % 7) * 0.12 + (i % 3) * 0.05).toFixed(2)}s`, opacity: Number((0.55 + ((i * 7) % 5) * 0.09).toFixed(2)) }}
        />
      ))}
      <rect x="16" y="78" width="80" height="4" rx="2" className="fill-ink-4 [animation:glyph-fade_4s_ease_infinite]" />
      <rect x="124" y="78" width="80" height="4" rx="2" className="fill-ink-4 [animation:glyph-fade_4s_ease_infinite]" style={{ animationDelay: "2s" }} />
    </svg>
  );
}

/** 04 · Automation — a pipeline with a pulse moving through it. */
export function AutomationGlyph({ active, className }: GlyphProps) {
  const xs = [22, 78, 134, 190];
  return (
    <svg viewBox="0 0 220 96" className={wrap(active, className)} aria-hidden="true">
      <path d="M22 48 H190" className="stroke-line-3" />
      {xs.map((x, i) => (
        <g key={x}>
          <rect x={x - 14} y="34" width="28" height="28" rx="7" className="fill-surface-2 stroke-line-3" />
          <rect
            x={x - 14}
            y="34"
            width="28"
            height="28"
            rx="7"
            className="fill-none stroke-[var(--hue)] [animation:glyph-blink_3.2s_ease_infinite]"
            style={{ animationDelay: `${i * 0.8}s` }}
          />
          <circle cx={x} cy="48" r="3" className="fill-ink-3" />
        </g>
      ))}
      <rect x="10" y="45" width="24" height="6" rx="3" className="fill-[var(--hue)] [animation:glyph-travel_3.2s_var(--ease-in-out)_infinite]" />
      <rect x="22" y="78" width="60" height="4" rx="2" className="fill-ink-4" />
      <rect x="22" y="14" width="40" height="4" rx="2" className="fill-ink-4" />
    </svg>
  );
}

/** 05 · Internal tools — a data table filling in. */
export function ToolsGlyph({ active, className }: GlyphProps) {
  const rows = [0, 1, 2, 3];
  const widths = [[70, 30, 40], [50, 46, 30], [82, 26, 38], [60, 40, 44]];
  return (
    <svg viewBox="0 0 220 96" className={wrap(active, className)} aria-hidden="true">
      <rect x="1" y="1" width="218" height="94" rx="8" className="fill-surface-2 stroke-line-2" />
      <rect x="12" y="12" width="46" height="5" rx="2.5" className="fill-ink-3" />
      <rect x="150" y="10" width="58" height="10" rx="5" className="fill-[var(--hue)]" opacity="0.9" />
      <path d="M12 26 H208" className="stroke-line-2" />
      {rows.map((r) => (
        <g key={r}>
          <path d={`M12 ${44 + r * 16} H208`} className="stroke-line" />
          {widths[r].map((w, c) => (
            <rect
              key={c}
              x={12 + c * 70}
              y={32 + r * 16}
              width={w}
              height="5"
              rx="2.5"
              className={cn(c === 0 ? "fill-ink-2" : "fill-ink-4", "origin-left [transform-box:fill-box] [animation:glyph-grow_5s_var(--ease-out-expo)_infinite]")}
              style={{ animationDelay: `${r * 0.35 + c * 0.12}s` }}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
