"use client";

import { MotionConfig } from "framer-motion";

/**
 * Site-wide motion policy. `reducedMotion="user"` makes Framer Motion skip
 * transform/layout animations (snapping to their targets) for visitors who
 * prefer reduced motion, while opacity still eases. Because the *initial*
 * markup is identical for everyone, server and client renders always match.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
