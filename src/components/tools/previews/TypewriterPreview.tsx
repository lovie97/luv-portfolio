import { cn } from "@/lib/utils";

const SAMPLE = "calm hands, steady rhythm, clean lines";

/** Typing lane: ghost text with the typed layer revealing in discrete steps. */
export function TypewriterPreview({ className }: { className?: string }) {
  return (
    <div className={cn("motion-loop relative flex h-full w-full flex-col justify-center gap-4 p-5 @max-[18rem]:gap-3 @max-[18rem]:p-4", className)} aria-hidden="true">
      <div className="flex items-center justify-between text-kicker text-ink-4">
        <span>60s · adaptive</span>
        <span className="inline-flex items-center gap-1.5 @max-[18rem]:hidden">
          <span className="dot dot-live" /> live coaching
        </span>
      </div>
      <div className="relative font-mono text-[clamp(0.95rem,2.2cqi,1.15rem)] leading-relaxed tracking-tight">
        <p className="text-ink-4">{SAMPLE}</p>
        <p
          className="absolute inset-0 text-ink [animation:tw-type_6s_steps(38)_infinite]"
          style={{ clipPath: "inset(0 100% 0 0)" }}
        >
          {SAMPLE}
        </p>
        <span
          className="absolute top-0 h-[1.3em] w-[2px] bg-[var(--hue)] [animation:tw-caret_6s_steps(38)_infinite]"
          style={{ left: 0 }}
        />
      </div>
      <div className="flex gap-1.5">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="h-1 flex-1 rounded-full bg-[var(--hue)] [animation:tw-accuracy_6s_steps(1)_infinite]"
            style={{ animationDelay: `${i * 0.45}s`, opacity: 0.2 }}
          />
        ))}
      </div>
    </div>
  );
}
