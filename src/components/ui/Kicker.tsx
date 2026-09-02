import { cn } from "@/lib/utils";

interface KickerProps {
  children: React.ReactNode;
  className?: string;
  /** Show a live status dot before the label. */
  live?: boolean;
  as?: "span" | "p" | "div";
}

/** Small mono eyebrow label used above headings. */
export function Kicker({ children, className, live, as: Tag = "span" }: KickerProps) {
  return (
    <Tag className={cn("text-kicker inline-flex items-center gap-2.5 text-ink-3", className)}>
      {live ? <span className="dot dot-live" aria-hidden="true" /> : <span className="h-px w-5 bg-line-3" aria-hidden="true" />}
      {children}
    </Tag>
  );
}
