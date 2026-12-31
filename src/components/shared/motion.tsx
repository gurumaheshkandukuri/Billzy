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
  splitCurrencyPrefix?: boolean;
  prefixClassName?: string;
}

function stripCurrencyPrefix(formatted: string, symbol: string): string {
  const trimmed = formatted.trim();
  if (trimmed.startsWith(symbol)) {
    return trimmed.slice(symbol.length).trimStart();
  }
  return trimmed;
}

export function AnimatedCounter({
  value,
  currencySymbol = "₹",
  className,
  splitCurrencyPrefix = false,
  prefixClassName,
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
    const formatted = formatCurrency(value, currencySymbol);
    const nextText = splitCurrencyPrefix
      ? stripCurrencyPrefix(formatted, currencySymbol)
      : formatted;
    if (prefersReduced) {
      if (spanRef.current) {
        spanRef.current.textContent = nextText;
      }
      return;
    }
    motionValue.set(value);
  }, [value, currencySymbol, motionValue, prefersReduced, splitCurrencyPrefix]);

  useEffect(() => {
    if (prefersReduced) return;
    const unsubscribe = springValue.on("change", (latest) => {
      if (spanRef.current) {
        const formatted = formatCurrency(latest, currencySymbol);
        spanRef.current.textContent = splitCurrencyPrefix
          ? stripCurrencyPrefix(formatted, currencySymbol)
          : formatted;
      }
    });
    return () => unsubscribe();
  }, [springValue, currencySymbol, prefersReduced, splitCurrencyPrefix]);

  const initialFormatted = formatCurrency(value, currencySymbol);

  if (splitCurrencyPrefix) {
    return (
      <span className={cn("inline-flex items-baseline tabular-nums", className)}>
        <span
          className={cn("mr-0.5 font-medium text-zinc-400", prefixClassName)}
          aria-hidden="true"
        >
          {currencySymbol}
        </span>
        <span className="sr-only">{currencySymbol}</span>
        <span ref={spanRef}>
          {stripCurrencyPrefix(initialFormatted, currencySymbol)}
        </span>
      </span>
    );
  }

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {initialFormatted}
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
