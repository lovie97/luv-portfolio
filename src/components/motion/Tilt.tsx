"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface TiltProps {
  children: React.ReactNode;
  className?: string;
  /** Max rotation in degrees. */
  max?: number;
  /** Parallax translation for the inner layer in px. */
  shift?: number;
  style?: React.CSSProperties;
}

/**
 * Pointer-responsive panel: tilts a few degrees toward the pointer and
 * exposes --px/--py (0..1) so children can add their own light effects.
 * Inert on touch and under reduced motion.
 */
export function Tilt({ children, className, max = 4, shift = 10, style }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 140, damping: 22, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 140, damping: 22, mass: 0.6 });
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const tx = useTransform(sx, [0, 1], [-shift, shift]);
  const ty = useTransform(sy, [0, 1], [-shift, shift]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType === "touch") return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, transformPerspective: 1200, ...style }}
      className={cn("[transform-style:preserve-3d]", className)}
    >
      <motion.div style={{ x: reduce ? 0 : tx, y: reduce ? 0 : ty }} className="h-full w-full">
        {children}
      </motion.div>
    </motion.div>
  );
}
