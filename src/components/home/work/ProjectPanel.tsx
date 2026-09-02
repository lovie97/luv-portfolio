import type { Project } from "@/lib/projects";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

interface ProjectPanelProps {
  project: Project;
  visual: React.ReactNode;
  flip?: boolean;
}

/**
 * One featured project: copy on one side, a bespoke live visual on the other.
 * Panels alternate sides; each takes its personality colour from `data-hue`.
 */
export function ProjectPanel({ project, visual, flip }: ProjectPanelProps) {
  const { index, name, kicker, headline, description, tags, status, cta, hue } = project;
  return (
    <Reveal as="article" amount={0.15} className="scroll-mt-28">
      <div
        data-hue={hue}
        aria-labelledby={`project-${project.id}`}
        className="group relative overflow-hidden rounded-[var(--radius-xl)] border border-line-2 bg-surface"
      >
        {/* Hue wash that wakes up on hover */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-px opacity-60 transition-opacity duration-700 group-hover:opacity-100",
            flip
              ? "bg-[radial-gradient(60%_80%_at_100%_100%,color-mix(in_oklab,var(--hue)_9%,transparent),transparent_70%)]"
              : "bg-[radial-gradient(60%_80%_at_0%_100%,color-mix(in_oklab,var(--hue)_9%,transparent),transparent_70%)]",
          )}
        />

        <div className="relative grid lg:grid-cols-12">
          <div className={cn("flex flex-col justify-between p-6 sm:p-9 lg:col-span-5 lg:p-11", flip && "lg:order-2")}>
            <header>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-kicker text-ink-4">{index}</span>
                <span className="chip chip-hue">{kicker}</span>
                <span className="chip">
                  {status.live ? <span className="dot dot-live" style={{ ["--hue" as string]: "var(--color-ok)" }} aria-hidden="true" /> : null}
                  {status.label}
                </span>
              </div>
              <h3 id={`project-${project.id}`} className="text-h2 mt-8 text-ink">
                {name}
              </h3>
              <p className="mt-3 text-[1.125rem] font-medium leading-snug tracking-[-0.01em] text-ink-2">{headline}</p>
              <p className="mt-6 max-w-[50ch] text-[0.975rem] leading-relaxed text-ink-2">{description}</p>
            </header>

            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                {tags.map((tag) => (
                  <li key={tag} className="chip">
                    {tag}
                  </li>
                ))}
              </ul>
              {cta ? (
                <Button href={cta.href} variant="secondary">
                  {cta.label}
                </Button>
              ) : null}
            </footer>
          </div>

          <div
            className={cn(
              "relative min-h-[16rem] border-t border-line bg-bg/40 lg:col-span-7 lg:min-h-[22rem] lg:border-t-0",
              flip ? "lg:order-1 lg:border-r" : "lg:border-l",
            )}
          >
            {visual}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
