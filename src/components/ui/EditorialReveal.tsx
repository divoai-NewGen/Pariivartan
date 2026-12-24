"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MaskedHeadingProps {
  text: string;
  as?: "h1" | "h2";
  className?: string;
  baseDelay?: number;
}

/**
 * Word-by-word masked reveal matching the homepage hero editorial animation.
 */
export function MaskedHeading({
  text,
  as = "h1",
  className = "",
  baseDelay = 0.25,
}: MaskedHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(" ");
  const Tag = as;

  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] mr-[0.26em] last:mr-0"
        >
          <motion.span
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 35 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.2 : 0.85,
                delay: prefersReducedMotion ? 0 : baseDelay + idx * 0.055,
                ease: EDITORIAL_EASE,
              },
            }}
            className="inline-block will-change-transform"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
