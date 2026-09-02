import { cn } from "@/lib/utils";

const BARS = 56;
// Deterministic pseudo-random heights so SSR and client agree.
const heights = Array.from({ length: BARS }, (_, i) => {
  const v = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const env = Math.sin((i / BARS) * Math.PI) * 0.6 + 0.4;
  return Number((0.18 + v * 0.82 * env).toFixed(4));
});

/** A waveform with a selection region and a sweeping playhead. */
export function AudioPreview({ className }: { className?: string }) {
  return (
    <div className={cn("motion-loop relative flex h-full w-full flex-col justify-center gap-3 p-5 @max-[18rem]:p-4", className)} aria-hidden="true">
      <div className="flex items-center justify-between text-kicker text-ink-4">
        <span>00:00.00</span>
        <span className="@max-[18rem]:hidden">trim · cut · fade</span>
      </div>
      <div className="relative h-20 overflow-hidden rounded-[var(--radius-sm)] border border-line bg-bg/50">
        <div className="absolute inset-y-0 left-[38%] w-[27%] border-x border-[var(--hue)] bg-[color-mix(in_oklab,var(--hue)_14%,transparent)]" />
        <div className="absolute inset-0 flex items-center gap-[2px] px-2">
          {heights.map((h, i) => (
            <span key={i} className="flex-1 rounded-full bg-ink-2/70" style={{ height: `${(h * 100).toFixed(2)}%` }} />
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-px bg-ink [animation:au-play_6s_linear_infinite]" />
      </div>
      <div className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] text-ink-3 @max-[16rem]:hidden">
        <span className="rounded-[4px] border border-line-2 px-2 py-0.5">Trim</span>
        <span className="rounded-[4px] border border-line-2 px-2 py-0.5">Cut</span>
        <span className="rounded-[4px] border border-[color-mix(in_oklab,var(--hue)_50%,transparent)] px-2 py-0.5 text-[var(--hue)]">Export WAV</span>
      </div>
    </div>
  );
}
