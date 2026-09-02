import { cn } from "@/lib/utils";
import { Kicker } from "./Kicker";

interface SectionHeadingProps {
  kicker: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "start" | "center";
  className?: string;
  id?: string;
  level?: "h1" | "h2";
}

export function SectionHeading({ kicker, title, lead, align = "start", className, id, level = "h2" }: SectionHeadingProps) {
  const Tag = level;
  return (
    <div className={cn("flex flex-col gap-5", align === "center" && "items-center text-center", className)}>
      <Kicker>{kicker}</Kicker>
      <Tag id={id} className={cn(level === "h1" ? "text-h1" : "text-h2", "max-w-[18ch] text-ink")}>
        {title}
      </Tag>
      {lead ? <p className="text-lead max-w-[56ch] text-ink-2">{lead}</p> : null}
    </div>
  );
}
