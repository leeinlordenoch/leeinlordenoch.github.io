"use client";

import { MotionConfig } from "framer-motion";

/** Respect the reader's reduced-motion setting in every Framer Motion animation. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
