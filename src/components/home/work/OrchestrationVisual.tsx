"use client";

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const AGENTS = [64, 132, 200, 268, 336];
const LEDGER = [
  { id: "agent-02", state: "verifying output", w: "82%", d: "0s" },
  { id: "agent-04", state: "executing step 3 / 5", w: "58%", d: "0.9s" },
  { id: "agent-01", state: "planning next cycle", w: "24%", d: "1.7s" },
];

/**
 * Lab-01: an orchestrator dispatching work to agents and collecting results.
 * SVG + SMIL for path-following packets (paused off-screen and omitted under
 * reduced motion), plus a small HTML run log.
 */
export function OrchestrationVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { margin: "-5% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (inView && !reduce) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
  }, [inView, reduce]);

  return (
    <div
      ref={ref}
      className="relative flex h-full min-h-[17rem] w-full flex-col overflow-hidden sm:min-h-[24rem]"
      aria-hidden="true"
    >
      {/* Ambient light following the orchestrator */}
      <div className="absolute inset-0 bg-[radial-gradient(40%_50%_at_25%_50%,color-mix(in_oklab,var(--hue)_14%,transparent),transparent_70%)]" />

      <div className="relative min-h-0 flex-1">
        <svg
          ref={svgRef}
          viewBox="0 0 640 400"
          className={cn(
            "motion-loop absolute inset-0 h-full w-full text-ink",
            !inView && "[&_*]:[animation-play-state:paused]",
          )}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {AGENTS.map((y, i) => (
              <path
                key={i}
                id={`edge-${i}`}
                d={`M244 200 C 330 200, 350 ${y}, 430 ${y}`}
              />
            ))}
          </defs>

          {/* Edges */}
          {AGENTS.map((y, i) => (
            <use
              key={i}
              href={`#edge-${i}`}
              className="fill-none stroke-line-3"
              strokeWidth="1"
            />
          ))}
          <path d="M64 160 V 100" className="stroke-line-3" />
          <path d="M64 240 V 300" className="stroke-line-3" />

          {/* Tools & memory */}
          <g>
            <rect
              x="48"
              y="52"
              width="196"
              height="48"
              rx="10"
              className="fill-surface-2 stroke-line-2"
            />
            <text
              x="78"
              y="80"
              className="fill-ink-3"
              fontSize="11"
              fontFamily="var(--font-mono)"
            >
              tools · APIs · browsers
            </text>
          </g>
          <g>
            <rect
              x="48"
              y="300"
              width="196"
              height="48"
              rx="10"
              className="fill-surface-2 stroke-line-2"
            />
            <text
              x="78"
              y="328"
              className="fill-ink-3"
              fontSize="11"
              fontFamily="var(--font-mono)"
            >
              shared memory
            </text>
            <rect
              x="208"
              y="318"
              width="20"
              height="12"
              rx="2"
              className="fill-none stroke-ink-4"
            />
            <rect
              x="211"
              y="321"
              width="14"
              height="2"
              className="fill-[var(--hue)] [animation:glyph-blink_3s_ease_infinite]"
            />
            <rect x="211" y="325" width="9" height="2" className="fill-ink-4" />
          </g>

          {/* Orchestrator */}
          <g>
            <rect
              x="48"
              y="160"
              width="196"
              height="80"
              rx="14"
              className="fill-bg stroke-[var(--hue)]"
              strokeOpacity="0.6"
            />
            <circle cx="78" cy="200" r="6" className="fill-[var(--hue)]" />
            <circle
              cx="78"
              cy="200"
              r="12"
              className="fill-none stroke-[var(--hue)] [transform-box:fill-box] origin-center [animation:glyph-ping_2.6s_var(--ease-out-quart)_infinite]"
            />
            <text
              x="98"
              y="196"
              className="fill-ink"
              fontSize="12"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              orchestrator
            </text>
            <text
              x="98"
              y="212"
              className="fill-ink-3"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              plan · dispatch · verify
            </text>
          </g>

          {/* Agents */}
          {AGENTS.map((y, i) => (
            <g key={y}>
              <rect
                x="430"
                y={y - 22}
                width="162"
                height="44"
                rx="10"
                className="fill-surface-2 stroke-line-2"
              />
              <text
                x="448"
                y={y + 4}
                className="fill-ink-2"
                fontSize="12"
                fontFamily="var(--font-mono)"
              >
                agent-0{i + 1}
              </text>
              <rect
                x="520"
                y={y - 3}
                width="40"
                height="6"
                rx="3"
                className="fill-ink-4"
              />
              <rect
                x="520"
                y={y - 3}
                width="40"
                height="6"
                rx="3"
                className="origin-left fill-[var(--hue)] [transform-box:fill-box] [animation:glyph-grow_5.2s_var(--ease-in-out)_infinite]"
                style={{ animationDelay: `${i * 0.55}s` }}
              />
              <circle
                cx="576"
                cy={y}
                r="3"
                className="fill-[var(--hue)] [animation:glyph-blink_2.8s_ease_infinite]"
                style={{ animationDelay: `${0.4 + i * 0.55}s` }}
              />
            </g>
          ))}

          {/* Packets (SMIL path-following); paused off-screen and under reduced motion */}
          {AGENTS.map((_, i) => (
            <g key={`p-${i}`}>
              <circle r="3.5" className="fill-[var(--hue)]">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  begin={`${i * 0.55}s`}
                >
                  <mpath href={`#edge-${i}`} />
                </animateMotion>
              </circle>
              <circle r="2.5" className="fill-ink-2">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  begin={`${1.4 + i * 0.55}s`}
                  keyPoints="1;0"
                  keyTimes="0;1"
                  calcMode="linear"
                >
                  <mpath href={`#edge-${i}`} />
                </animateMotion>
              </circle>
            </g>
          ))}
        </svg>
      </div>

      {/* Run log — in normal flow below the diagram so it never covers a node */}
      <div className="motion-loop mx-4 mb-4 hidden shrink-0 rounded-[var(--radius-md)] border border-line-2 bg-bg/80 p-3 font-mono text-[0.68rem] sm:block sm:mx-6 sm:mb-6">
        <div className="flex items-center justify-between text-ink-4">
          <span>run log</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="dot dot-live" /> live
          </span>
        </div>
        <ul className="mt-2 space-y-1.5">
          {LEDGER.map((row) => (
            <li
              key={row.id}
              className="grid grid-cols-[5rem_1fr_auto] items-center gap-3 text-ink-2"
            >
              <span className="text-ink-3">{row.id}</span>
              <span className="h-1 overflow-hidden rounded-full bg-line-2">
                <span
                  className="block h-full origin-left rounded-full bg-[var(--hue)] [animation:glyph-grow_5.2s_var(--ease-in-out)_infinite]"
                  style={{ width: row.w, animationDelay: row.d }}
                />
              </span>
              <span className="truncate text-ink-3">{row.state}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
