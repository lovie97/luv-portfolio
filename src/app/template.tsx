"use client";

import { motion } from "framer-motion";

/**
 * Page entrance. Remounts on every route change so each page gets a quick
 * rise + fade without touching routing, history or deep links. Reduced-motion
 * users get the fade only (see MotionProvider).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
