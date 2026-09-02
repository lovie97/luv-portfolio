"use client";

import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { Kicker } from "@/components/ui/Kicker";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="container-x scroll-mt-24 pt-28 md:pt-40">
      <Reveal amount={0.2}>
        <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-line-2 bg-surface px-6 py-16 sm:px-12 sm:py-24 lg:px-20 lg:py-28">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 lattice opacity-40 mask-fade-x" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -right-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-accent)_22%,transparent),transparent)]"
          />

          <div className="relative">
            <Kicker live>Available for projects</Kicker>
            <h2 id="contact-title" className="text-display mt-7 max-w-[13ch] text-ink">
              Have a problem <span className="text-ink-3">worth solving?</span>
            </h2>

            <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
              <p className="text-lead max-w-[46ch] text-ink-2 lg:col-span-6">
                Whether you have a clear project in mind or just know something needs streamlining, let&apos;s talk.
                No pitch, no pressure — a conversation about what you&apos;re trying to solve. I usually reply within
                a few hours.
              </p>
              <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
                <Magnetic strength={10}>
                  <Button href={site.links.linkedin} size="lg" iconRight={<ArrowUpRight className="size-4" aria-hidden="true" />}>
                    Message me on LinkedIn
                  </Button>
                </Magnetic>
                <Button href="/tools" variant="ghost" size="lg">
                  Or try the tools first
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
