"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  /** Lines to reveal; each line animates as a masked block. */
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "p" | "div";
  id?: string;
}

/**
 * Masked line reveal: each line slides up out of an overflow-clipped box.
 * Under reduced motion (MotionConfig) the transform snaps, so lines just appear.
 */
export function SplitText({ lines, className, lineClassName, delay = 0, stagger = 0.09, as: Tag = "div", id }: SplitTextProps) {
  return (
    <Tag id={id} className={cn(className)}>
      {lines.map((line, i) => (
        <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
          <motion.span
            className={cn("block will-change-transform", lineClassName)}
            initial={{ y: "108%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.95, delay: delay + i * stagger, ease: [0.16, 1, 0.3, 1] }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
