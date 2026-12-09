"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Initializes Lenis smooth scrolling and keeps it synchronized with GSAP's
 * ScrollTrigger ticker. Designed to be mounted once at the root layout level.
 */
export function useLenisScroll() {
  useEffect(() => {
    // Create Lenis with autoRaf disabled so GSAP's ticker drives every frame
    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      respectReducedMotion: true,
    });

    // Keep GSAP ScrollTrigger positions synced whenever Lenis scrolls
    lenis.on("scroll", ScrollTrigger.update);

    // GSAP ticker provides time in seconds; Lenis expects milliseconds
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    // Disable GSAP lag smoothing so Lenis scroll interpolation never jumps after tab switches
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
    };
  }, []);
}
