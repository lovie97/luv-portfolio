import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "error" | "warn";

const tones: Record<Tone, { icon: typeof Info; className: string }> = {
  info: { icon: Info, className: "border-line-2 bg-surface text-ink-2" },
  success: {
    icon: CheckCircle2,
    className: "border-[color-mix(in_oklab,var(--color-ok)_40%,transparent)] bg-[color-mix(in_oklab,var(--color-ok)_9%,transparent)] text-ink",
  },
  warn: {
    icon: AlertTriangle,
    className: "border-[color-mix(in_oklab,var(--color-warn)_40%,transparent)] bg-[color-mix(in_oklab,var(--color-warn)_9%,transparent)] text-ink",
  },
  error: {
    icon: AlertTriangle,
    className: "border-[color-mix(in_oklab,var(--color-danger)_45%,transparent)] bg-[color-mix(in_oklab,var(--color-danger)_10%,transparent)] text-ink",
  },
};

interface NoticeProps {
  tone?: Tone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
  role?: "alert" | "status";
}

/** Inline status message. Uses an icon + text so the state isn't colour-only. */
export function Notice({ tone = "info", title, children, className, role }: NoticeProps) {
  const { icon: Icon, className: toneClass } = tones[tone];
  const iconColor = tone === "error" ? "text-danger" : tone === "success" ? "text-ok" : tone === "warn" ? "text-warn" : "text-ink-3";
  return (
    <div role={role ?? (tone === "error" ? "alert" : "status")} className={cn("flex gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm", toneClass, className)}>
      <Icon className={cn("mt-0.5 size-4 shrink-0", iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 leading-relaxed">
        {title ? <p className="font-medium text-ink">{title}</p> : null}
        {children ? <div className={cn(title && "mt-0.5 text-ink-2")}>{children}</div> : null}
      </div>
    </div>
  );
}
