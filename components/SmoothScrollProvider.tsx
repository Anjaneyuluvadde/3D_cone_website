"use client";

import type { ReactNode } from "react";
import { useLenisScroll } from "@/hooks/useLenisScroll";

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Root client wrapper that initializes Lenis + GSAP ScrollTrigger sync once.
 * Should only be rendered once inside app/layout.tsx.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  useLenisScroll();
  return <>{children}</>;
}
