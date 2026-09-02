import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { runtimeLabel, type Tool } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface ToolShellProps {
  tool: Tool;
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared frame for every tool page: breadcrumb, editorial header with the
 * tool's hue, then the application itself.
 */
export function ToolShell({ tool, children, className }: ToolShellProps) {
  return (
    <div data-hue={tool.hue} className={cn("container-x pb-8 pt-[calc(var(--nav-h)+1.75rem)] md:pt-[calc(var(--nav-h)+3rem)]", className)}>
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-kicker text-ink-4">
          <li>
            <Link href="/tools" className="link-quiet inline-flex min-h-6 items-center gap-1.5">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Labs
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink-2">
            {tool.name}
          </li>
        </ol>
      </nav>

      <header className="mt-8 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <div className="flex items-center gap-3">
            <span className="text-kicker text-ink-4">{tool.index}</span>
            <span className="chip chip-hue">{tool.category}</span>
          </div>
          <h1 className="text-h1 mt-5 text-ink">{tool.name}</h1>
          <p className="text-lead mt-5 max-w-[54ch] text-ink-2">{tool.description}</p>
        </div>
        <div className="md:col-span-4 md:justify-self-end">
          <span className="chip normal-case tracking-normal text-[0.75rem]">
            <span className="dot" aria-hidden="true" /> {runtimeLabel[tool.runtime]}
          </span>
        </div>
      </header>

      <div className="mt-10 md:mt-14">{children}</div>
    </div>
  );
}
