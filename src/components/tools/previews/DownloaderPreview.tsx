import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

/** A download ring filling while the format toggles between MP4 and MP3. */
export function DownloaderPreview({ className }: { className?: string }) {
  return (
    <div className={cn("motion-loop relative flex h-full w-full items-center justify-center gap-6 p-5 @max-[20rem]:flex-col @max-[20rem]:gap-4", className)} aria-hidden="true">
      <div className="relative size-24 shrink-0 @max-[20rem]:size-20">
        <svg viewBox="0 0 96 96" className="size-full -rotate-90">
          <circle cx="48" cy="48" r="42" className="fill-none stroke-line-2" strokeWidth="4" />
          <circle
            cx="48"
            cy="48"
            r="42"
            className="fill-none stroke-[var(--hue)] [animation:ring-sweep_4s_var(--ease-in-out)_infinite]"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="264"
            strokeDashoffset="264"
          />
        </svg>
        <Download className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 text-ink" />
      </div>
      <div className="flex min-w-0 flex-col gap-3 @max-[20rem]:items-center">
        <div className="h-2.5 w-36 max-w-full rounded-full bg-ink-4/70 @max-[20rem]:hidden" />
        <div className="h-2.5 w-24 rounded-full bg-ink-4/40 @max-[20rem]:hidden" />
        <div className="mt-1 flex gap-1.5 font-mono text-[0.7rem]">
          <span className="rounded-full border border-line-2 px-2.5 py-1 text-ink-3 [animation:dl-toggle_4s_steps(1)_infinite]">MP4</span>
          <span className="rounded-full border border-line-2 px-2.5 py-1 text-ink-3 [animation:dl-toggle_4s_steps(1)_infinite]" style={{ animationDelay: "2s" }}>
            MP3
          </span>
        </div>
      </div>
    </div>
  );
}
