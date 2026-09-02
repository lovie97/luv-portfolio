"use client";

import Link from "next/link";
import { useRef } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { AgentsGlyph, AutomationGlyph, ToolsGlyph, VoiceGlyph, WebAppGlyph } from "./CapabilityGlyphs";
import { cn } from "@/lib/utils";

type Glyph = (p: { active: boolean; className?: string }) => React.ReactElement;

interface Capability {
  index: string;
  title: string;
  body: string;
  ref?: { label: string; href: string };
  hue: string;
  Glyph: Glyph;
}

const capabilities: Capability[] = [
  {
    index: "01",
    title: "Web applications",
    body: "Customer-facing products and dashboards with real depth — auth, data, payments, admin. React and Next.js in front, Node or Python behind.",
    ref: { label: "Web Tools Suite", href: "/tools" },
    hue: "var(--color-sky)",
    Glyph: WebAppGlyph,
  },
  {
    index: "02",
    title: "AI systems & agents",
    body: "LLM-powered features and autonomous agents that plan, use tools and check their own output, with the orchestration and guardrails that keep them reliable.",
    ref: { label: "Lab-01 Platform", href: "/#work" },
    hue: "var(--color-accent)",
    Glyph: AgentsGlyph,
  },
  {
    index: "03",
    title: "Voice agents",
    body: "Phone agents that hold a natural conversation: reception, lead qualification and outbound follow-up, around the clock.",
    ref: { label: "AI Voice Agents", href: "/#work" },
    hue: "var(--color-mint)",
    Glyph: VoiceGlyph,
  },
  {
    index: "04",
    title: "Automation & integrations",
    body: "Workflows that connect the tools a team already lives in and remove the copy-paste in between. Scheduled, event-driven and observable.",
    hue: "var(--color-amber)",
    Glyph: AutomationGlyph,
  },
  {
    index: "05",
    title: "Internal tools & products",
    body: "Purpose-built tools for operations teams: fast to ship, obvious to use, and easy to change when the process changes.",
    hue: "var(--color-teal)",
    Glyph: ToolsGlyph,
  },
];

export function Capabilities() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="container-x pt-28 md:pt-40">
      <Reveal>
        <SectionHeading
          id="capabilities-title"
          kicker="Capabilities"
          title={
            <>
              One engineer, <span className="text-ink-3">five surfaces.</span>
            </>
          }
          lead="Problems rarely respect job titles. I work across the whole stack so the solution can be whatever the problem actually needs."
        />
      </Reveal>

      <ol className="mt-14 border-t border-line md:mt-20">
        {capabilities.map((cap, i) => (
          <CapabilityRow key={cap.index} cap={cap} delay={i * 0.04} />
        ))}
      </ol>
    </section>
  );
}

function CapabilityRow({ cap, delay }: { cap: Capability; delay: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px -10% 0px" });
  const { Glyph } = cap;

  return (
    <Reveal as="li" delay={delay} amount={0.3} className="border-b border-line">
      <div
        ref={ref as unknown as React.RefObject<HTMLDivElement>}
        style={{ ["--hue" as string]: cap.hue }}
        className={cn(
          "group grid gap-6 py-8 md:grid-cols-12 md:items-center md:gap-8 md:py-10",
          "transition-colors duration-300",
        )}
      >
        <div className="text-kicker text-ink-4 md:col-span-1">{cap.index}</div>

        <div className="md:col-span-6">
          <h3 className="text-h3 text-ink transition-transform duration-500 ease-out-expo group-hover:translate-x-1">{cap.title}</h3>
          <p className="mt-3 max-w-[54ch] text-[0.975rem] leading-relaxed text-ink-2">{cap.body}</p>
          {cap.ref ? (
            <Link href={cap.ref.href} className="link-quiet mt-3 inline-flex min-h-6 items-center gap-1.5 text-sm">
              <span className="dot" style={{ boxShadow: "none", width: 6, height: 6 }} aria-hidden="true" />
              See it in {cap.ref.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="md:col-span-5 md:justify-self-end">
          <div className="h-[7.5rem] w-full max-w-[18rem] opacity-80 transition-opacity duration-300 group-hover:opacity-100 md:h-[8.25rem] md:w-[19rem]">
            <Glyph active={inView} />
          </div>
        </div>
      </div>
    </Reveal>
  );
}
