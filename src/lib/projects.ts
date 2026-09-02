/**
 * Featured work shown on the homepage. Copy here is the source of truth;
 * the panels in components/home/work render it.
 */
export type ProjectHue = "accent" | "sky" | "mint";

export interface Project {
  id: "lab-01" | "web-tools" | "voice-agents";
  index: string;
  name: string;
  kicker: string;
  headline: string;
  description: string;
  tags: readonly string[];
  hue: ProjectHue;
  status: { label: string; live?: boolean };
  cta?: { label: string; href: string; external?: boolean };
}

export const projects: readonly Project[] = [
  {
    id: "lab-01",
    index: "01",
    name: "Lab-01 Platform",
    kicker: "AI orchestration",
    headline: "A control plane for autonomous AI agents.",
    description:
      "Lab-01 runs fleets of AI agents that plan, act and verify their own work. It handles scheduling, shared memory, tool access and guardrails so the agents stay useful while people stay in control. Built for the kind of repetitive, multi-step work a team never has time for.",
    tags: ["AI agents", "Automation", "Distributed systems"],
    hue: "accent",
    status: { label: "Private beta" },
    cta: { label: "Ask about access", href: "/#contact" },
  },
  {
    id: "web-tools",
    index: "02",
    name: "Web Tools Suite",
    kicker: "Free utilities",
    headline: "Small tools that do one job properly.",
    description:
      "A growing set of utilities built because the alternatives were slow, ad-ridden or quietly harvesting data. A typing trainer, a URL shortener, a YouTube downloader and a browser-based audio editor — each one focused, fast and free.",
    tags: ["Web apps", "Privacy-first", "Open to everyone"],
    hue: "sky",
    status: { label: "Live", live: true },
    cta: { label: "Open the tools", href: "/tools" },
  },
  {
    id: "voice-agents",
    index: "03",
    name: "AI Voice Agents",
    kicker: "Conversational automation",
    headline: "Phone agents that answer, qualify and follow up.",
    description:
      "AI-powered phone agents that handle reception, qualify inbound leads and run outbound outreach around the clock. They hold a natural conversation, capture what matters and hand real opportunities to real people — so nobody misses a call again.",
    tags: ["Voice AI", "Automation", "Sales & reception"],
    hue: "mint",
    status: { label: "In production" },
    cta: { label: "Talk about a voice agent", href: "/#contact" },
  },
];
