/**
 * Single source of truth for site-wide identity, links and navigation.
 */
export const site = {
  name: "Luv Patel",
  shortName: "LUV",
  url: "https://luvpatel.net",
  title: "Luv Patel · Software, AI systems & automation",
  description:
    "Luv Patel builds software that turns complex problems into elegant systems: web applications, AI agent platforms, voice agents, automation and internal tools.",
  locale: "en_US",
  links: {
    linkedin: "https://www.linkedin.com/in/luv-patel97/",
  },
  nav: [
    { label: "Work", href: "/#work" },
    { label: "About", href: "/#about" },
    { label: "Tools", href: "/tools" },
    { label: "Contact", href: "/#contact" },
  ],
} as const;

export type NavItem = (typeof site.nav)[number];
