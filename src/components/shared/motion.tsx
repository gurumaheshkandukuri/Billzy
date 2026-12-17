"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export const SNAPPY_SPRING = {
  type: "spring" as const,
  stiffness: 480,
  damping: 38,
};

export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : "hidden"}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.03,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={
        prefersReduced
          ? undefined
          : {
              hidden: { opacity: 0, y: 10 },
              visible: {
                opacity: 1,
                y: 0,
                transition: SNAPPY_SPRING,
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  currencySymbol?: string;
  className?: string;
}

export function AnimatedCounter({
  value,
  currencySymbol = "₹",
  className,
}: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const spanRef = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(value);
  const springValue = useSpring(motionValue, {
    stiffness: 220,
    damping: 26,
    mass: 0.8,
  });

  useEffect(() => {
    if (prefersReduced) {
      if (spanRef.current) {
        spanRef.current.textContent = formatCurrency(value, currencySymbol);
      }
      return;
    }
    motionValue.set(value);
  }, [value, currencySymbol, motionValue, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;
    const unsubscribe = springValue.on("change", (latest) => {
      if (spanRef.current) {
        spanRef.current.textContent = formatCurrency(latest, currencySymbol);
      }
    });
    return () => unsubscribe();
  }, [springValue, currencySymbol, prefersReduced]);

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {formatCurrency(value, currencySymbol)}
    </span>
  );
}

export function TactileButton({
  children,
  className,
  ...props
}: HTMLMotionProps<"button">) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      whileHover={prefersReduced ? undefined : { y: -1 }}
      transition={SNAPPY_SPRING}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
