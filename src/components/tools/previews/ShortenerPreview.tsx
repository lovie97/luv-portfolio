import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** A long URL folding down into a short link. */
export function ShortenerPreview({ className }: { className?: string }) {
  return (
    <div className={cn("motion-loop relative flex h-full w-full flex-col justify-center gap-3 p-5 font-mono @max-[18rem]:gap-2 @max-[18rem]:p-4", className)} aria-hidden="true">
      <div className="text-kicker text-ink-4">long url</div>
      <div className="relative h-9 overflow-hidden rounded-[var(--radius-sm)] border border-line-2 bg-bg/60 px-3 text-[0.8rem] leading-9 text-ink-2">
        <span className="block whitespace-nowrap [animation:sh-collapse_5s_var(--ease-in-out)_infinite]">
          example.com/blog/2026/how-we-rebuilt-the-billing-pipeline?utm_source=newsletter&amp;utm_campaign=q3
        </span>
      </div>
      <div className="flex items-center gap-2 text-ink-4">
        <ArrowRight className="size-3.5 [animation:sh-arrow_5s_var(--ease-in-out)_infinite]" />
        <span className="text-kicker">shortened</span>
      </div>
      <div className="flex h-9 items-center justify-between rounded-[var(--radius-sm)] border border-[color-mix(in_oklab,var(--hue)_40%,transparent)] bg-[color-mix(in_oklab,var(--hue)_8%,transparent)] px-3 text-[0.85rem] text-ink [animation:sh-reveal_5s_var(--ease-out-expo)_infinite]">
        <span>tinyurl.com/<span className="text-[var(--hue)]">rebuilt-billing</span></span>
        <span className="text-kicker text-ink-3">copy</span>
      </div>
    </div>
  );
}
