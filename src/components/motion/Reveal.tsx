"use client";

import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds. */
  delay?: number;
  /** Pixel distance for the rise. */
  y?: number;
  once?: boolean;
  /** How much of the element must be visible before revealing (0-1). */
  amount?: number;
  as?: "div" | "section" | "li" | "span" | "article" | "header" | "figure";
}

/**
 * Scroll-triggered rise + fade. Transform/opacity only; the site-wide
 * MotionConfig turns it into a plain fade for reduced-motion users.
 */
export function Reveal({ children, className, delay = 0, y = 22, once = true, amount = 0.25, as = "div" }: RevealProps) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

/** A group whose children (motion.* with `variants={staggerChild}`) stagger in on view. */
export function Stagger({ children, className, as = "div", amount = 0.2 }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "ol"; amount?: number }) {
  const Comp = motion[as];
  return (
    <Comp className={cn(className)} variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, amount }}>
      {children}
    </Comp>
  );
}
