import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const facts = [
  { term: "Focus", detail: "Web applications, AI systems, automation and internal tools." },
  { term: "Stack", detail: "TypeScript · React & Next.js · Node · Python · cloud infrastructure." },
  { term: "Way of working", detail: "Understand the pain, design the smallest system that removes it, ship, iterate." },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="container-x scroll-mt-24 pt-28 md:pt-40">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-5" as="figure">
          <div className="group relative aspect-[4/5] w-full max-w-[26rem] overflow-hidden rounded-[var(--radius-lg)] border border-line-2 bg-surface">
            <Image
              src="/profile-1400.webp"
              alt="Luv Patel"
              fill
              sizes="(max-width: 1024px) 90vw, 36vw"
              className="object-cover grayscale contrast-[1.06] transition-[filter] duration-700 ease-out-quart group-hover:grayscale-0"
            />
            {/* Tone the photo into the palette */}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,9,11,0)_40%,rgba(8,9,11,0.75)_100%)]" aria-hidden="true" />
            <div className="absolute inset-0 mix-blend-color bg-[color-mix(in_oklab,var(--color-accent)_18%,transparent)] opacity-40 transition-opacity duration-700 group-hover:opacity-0" aria-hidden="true" />
            {/* Scan line */}
            <div className="motion-loop pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="absolute inset-x-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.08),transparent)] [animation:scan-y_7s_linear_infinite]" />
            </div>
            {/* Registration marks */}
            <span aria-hidden="true" className="absolute left-3 top-3 size-4 border-l border-t border-ink/40" />
            <span aria-hidden="true" className="absolute right-3 top-3 size-4 border-r border-t border-ink/40" />
            <span aria-hidden="true" className="absolute bottom-3 left-3 size-4 border-b border-l border-ink/40" />
            <span aria-hidden="true" className="absolute bottom-3 right-3 size-4 border-b border-r border-ink/40" />

            <figcaption className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <span className="chip chip-hue" style={{ ["--hue" as string]: "var(--color-ok)" }}>
                <span className="dot dot-live" aria-hidden="true" /> Available for projects
              </span>
              <span className="text-kicker text-ink-3">Luv Patel</span>
            </figcaption>
          </div>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <SectionHeading
              id="about-title"
              kicker="About"
              title={
                <>
                  I build the systems <span className="text-ink-3">behind the product.</span>
                </>
              }
            />
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-10 max-w-[60ch] space-y-5 text-[1.0625rem] leading-relaxed text-ink-2">
              <p>
                I&apos;m a full-stack engineer who likes the unglamorous middle of a problem: the manual steps, the
                brittle handoffs, the spreadsheet somebody updates every Friday. That&apos;s where good software
                changes how a team works.
              </p>
              <p>
                My approach is simple. Understand the pain first, then build the smallest system that removes it — a
                polished web app, an automation that quietly runs overnight, an internal tool people actually open, or
                an AI agent that handles the repetitive part end to end. No unnecessary complexity, no jargon standing
                in for results.
              </p>
              <p>
                That work has helped teams streamline operations, cut hours of manual effort every week and ship the
                customer-facing features they&apos;d been putting off.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.14}>
            <dl className="mt-12 grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.term}>
                  <dt className="text-kicker text-ink-4">{f.term}</dt>
                  <dd className="mt-2.5 text-[0.95rem] leading-relaxed text-ink">{f.detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
