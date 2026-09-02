"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { Kicker } from "@/components/ui/Kicker";
import { Button } from "@/components/ui/Button";
import { SplitText } from "@/components/motion/SplitText";

const HeroField = dynamic(() => import("./HeroField").then((m) => m.HeroField), { ssr: false });

const disciplines = ["Web apps", "AI systems", "Voice agents", "Automation", "Internal tools"];

export function Hero() {
  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100dvh] flex-col justify-end overflow-hidden pt-[calc(var(--nav-h)+1rem)]"
    >
      {/* Field */}
      <div className="absolute inset-0 -z-10 mask-fade-y">
        <HeroField className="absolute inset-0 h-full w-full" />
        {/* Quiet the field behind the headline so the type stays crisp. */}
        <div className="absolute inset-0 bg-[radial-gradient(90%_45%_at_35%_78%,rgba(8,9,11,0.85),rgba(8,9,11,0.3)_60%,transparent_80%)] md:bg-[radial-gradient(55%_60%_at_18%_62%,rgba(8,9,11,0.92),rgba(8,9,11,0.35)_55%,transparent_75%)]" />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-bg" />

      <div className="container-x relative pb-8 pt-16 sm:pb-10 md:pt-24">
        <motion.div {...fade(0.05)}>
          <Kicker live>Luv Patel · Software engineer · Available for projects</Kicker>
        </motion.div>

        <SplitText
          as="h1"
          id="hero-title"
          className="text-display mt-7 text-ink"
          delay={0.15}
          lines={[
            "Complex problems,",
            <span key="l2" className="text-ink-3 [font-variation-settings:'wdth'_90,'wght'_500]">
              elegant systems.
            </span>,
          ]}
        />

        <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end">
          <motion.p {...fade(0.55)} className="text-lead max-w-[44ch] text-ink-2 md:col-span-6 lg:col-span-5">
            I design and build software that takes messy, manual, multi-step work and turns it into systems that
            run themselves — web applications, AI agent platforms, voice agents and internal tools.
          </motion.p>

          <motion.div {...fade(0.7)} className="flex flex-wrap gap-3 md:col-span-6 md:justify-end lg:col-span-7">
            <Button href="/#work" size="lg" iconRight={<ArrowDown className="size-4" aria-hidden="true" />}>
              Explore the work
            </Button>
            <Button href="/tools" variant="secondary" size="lg">
              Open the tools
            </Button>
            <Button href="/#contact" variant="ghost" size="lg">
              Contact
            </Button>
          </motion.div>
        </div>

        <motion.div
          {...fade(0.9)}
          className="mt-12 flex items-center justify-between gap-6 border-t border-line pt-5 text-kicker text-ink-4 md:mt-16"
        >
          <span className="inline-flex items-center gap-3">
            <span className="relative block h-6 w-px overflow-hidden bg-line-2" aria-hidden="true">
              <span className="motion-loop absolute inset-x-0 top-0 h-3 bg-ink-2 [animation:scan-y_1.8s_var(--ease-in-out)_infinite]" />
            </span>
            Scroll
          </span>
          <ul className="hidden items-center gap-7 lg:flex" aria-label="Disciplines">
            {disciplines.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <Link
            href={site.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="link-quiet inline-flex min-h-6 items-center gap-1.5 text-kicker"
          >
            LinkedIn <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
