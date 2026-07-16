"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { type ReactNode, type MouseEvent } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";

const PROXIMITY = 40;
const MAX_TRANSLATE = 3;

/** §5.3 pill buttons with §6.4 magnetic hover (skipped under reduced motion). */
function useMagnetic() {
  const reducedMotion = usePrefersReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });

  const onMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > rect.width / 2 + PROXIMITY) return;
    x.set((dx / (rect.width / 2 + PROXIMITY)) * MAX_TRANSLATE);
    y.set((dy / (rect.height / 2 + PROXIMITY)) * MAX_TRANSLATE);
  };

  const onMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return { x, y, onMouseMove, onMouseLeave };
}

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary";
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  className?: string;
  type?: "button" | "submit";
};

export function Button({
  children,
  variant = "primary",
  onClick,
  href,
  target,
  rel,
  className = "",
  type = "button",
}: ButtonProps) {
  const { x, y, onMouseMove, onMouseLeave } = useMagnetic();

  const styles =
    variant === "primary"
      ? "bg-espresso text-flour hover:bg-terracotta"
      : "border border-terracotta text-terracotta-deep bg-transparent hover:bg-terracotta/5";

  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-body font-medium transition-colors min-h-11 ${styles} ${className}`;

  if (href) {
    return (
      <motion.a
        href={href}
        target={target}
        rel={rel}
        style={{ x, y }}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className={classes}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      style={{ x, y }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={classes}
    >
      {children}
    </motion.button>
  );
}
