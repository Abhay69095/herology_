import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';

export const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function ScrollProgressRule() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="h-[2px] w-full origin-left bg-[#790B13]"
    />
  );
}

export function ScrollReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: prefersReduced ? 0 : 0.72, delay: prefersReduced ? 0 : delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function VelocityEditorialFloat({
  children,
  range = 10,
  className = '',
}: {
  children: React.ReactNode;
  range?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 38,
    stiffness: 180,
    mass: 0.6,
  });
  const y = useTransform(smoothVelocity, [-1800, 0, 1800], [range, 0, -range]);

  return (
    <motion.div
      style={prefersReduced ? undefined : { y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
      transition={{ duration: prefersReduced ? 0 : 0.28, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}
