import { motion, useReducedMotion, type MotionProps } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps extends MotionProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * Editorial reveal — fades + lifts on enter.
 * Fully collapses to an instant fade when the user prefers reduced motion.
 */
export function Reveal({
  children,
  delay = 0,
  y = 40,
  className,
  ...rest
}: RevealProps) {
  const reduced = useReducedMotion();
  const offset = reduced ? 0 : y;
  const duration = reduced ? 0.15 : 0.8;

  return (
    <motion.div
      initial={{ opacity: 0, y: offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
