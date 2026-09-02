import Link from "next/link";
import { cn } from "@/lib/utils";

interface WordmarkProps {
  className?: string;
  /** Visual size; the mark is always the same shape. */
  size?: "sm" | "md" | "lg";
  asLink?: boolean;
  onClick?: () => void;
}

const sizes = { sm: "text-[1.05rem]", md: "text-[1.25rem]", lg: "text-[1.5rem]" };

/**
 * LUV wordmark. Set in the display face with a hard accent stop —
 * the dot is the brand's only permanent use of the accent colour.
 */
export function Wordmark({ className, size = "md", asLink = true, onClick }: WordmarkProps) {
  const inner = (
    <span
      className={cn(
        "font-display font-bold leading-none tracking-[-0.06em] [font-variation-settings:'wdth'_85,'opsz'_24] text-ink transition-[font-size] duration-300",
        sizes[size],
      )}
    >
      LUV
      <span className="text-accent" aria-hidden="true">
        .
      </span>
    </span>
  );

  if (!asLink) return <span className={cn("inline-flex items-center", className)}>{inner}</span>;

  return (
    <Link
      href="/"
      aria-label="Luv Patel — home"
      onClick={onClick}
      className={cn("inline-flex min-h-10 items-center rounded-sm px-1 -mx-1 transition-opacity hover:opacity-80", className)}
    >
      {inner}
    </Link>
  );
}
