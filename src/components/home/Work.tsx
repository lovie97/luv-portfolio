import { projects } from "@/lib/projects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectPanel } from "./work/ProjectPanel";
import { OrchestrationVisual } from "./work/OrchestrationVisual";
import { ToolsVisual } from "./work/ToolsVisual";
import { VoiceVisual } from "./work/VoiceVisual";

const visuals: Record<string, React.ReactNode> = {
  "lab-01": <OrchestrationVisual />,
  "web-tools": <ToolsVisual />,
  "voice-agents": <VoiceVisual />,
};

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-24 pt-28 md:pt-40">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            id="work-title"
            kicker="Selected work"
            title={
              <>
                Things I&apos;ve built <span className="text-ink-3">and keep running.</span>
              </>
            }
            lead="Three systems, three very different problems. Each panel is a live sketch of how the real thing works."
          />
        </Reveal>
      </div>

      <div className="container-x mt-14 flex flex-col gap-6 md:mt-20 md:gap-8">
        {projects.map((project, i) => (
          <ProjectPanel key={project.id} project={project} visual={visuals[project.id]} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}
