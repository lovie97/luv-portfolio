import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tools } from "@/lib/tools";
import { ToolPreview } from "@/components/tools/previews";
import { withBasePath } from "@/lib/paths";

/** Web Tools Suite: four live previews, each a doorway into the tool. */
export function ToolsVisual() {
  return (
    <div className="relative grid h-full min-h-[16rem] w-full grid-cols-1 gap-3 p-4 xs:grid-cols-2 sm:gap-4 sm:p-6 lg:min-h-[24rem]">
      {tools.map((tool) => {
        const className =
          "group/tile relative flex min-h-[9.5rem] flex-col overflow-hidden rounded-[var(--radius-md)] border border-line-2 bg-bg/60 transition-[border-color,transform] duration-300 ease-out-quart hover:-translate-y-0.5 hover:border-line-3 focus-visible:-translate-y-0.5";
        const inner = (
          <>
            <ToolPreview tool={tool} className="min-h-0 flex-1" />
            <span className="flex items-center justify-between border-t border-line px-3.5 py-2.5 text-[0.8rem] font-medium text-ink">
              {tool.name}
              <ArrowUpRight className="size-3.5 text-ink-4 transition-transform duration-300 group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:text-ink" aria-hidden="true" />
            </span>
          </>
        );
        return tool.standalone ? (
          <a key={tool.id} href={withBasePath(tool.href)} className={className} aria-label={`Open ${tool.name}`}>
            {inner}
          </a>
        ) : (
          <Link key={tool.id} href={tool.href} className={className} aria-label={`Open ${tool.name}`}>
            {inner}
          </Link>
        );
      })}
    </div>
  );
}
