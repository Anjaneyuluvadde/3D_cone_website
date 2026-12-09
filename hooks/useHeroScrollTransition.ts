"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { CanSceneHandle } from "@/components/CanScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface UseHeroScrollTransitionOptions {
  /** Pinned outer container ref wrapping both hero and product layers */
  containerRef: RefObject<HTMLElement | null>;
  /** Ref to the fixed CanScene exposing getOuterGroup() for scroll-driven 3D transforms */
  canRef: RefObject<CanSceneHandle | null>;
  /** True once the Three.js outerGroup has mounted inside CanScene */
  isCanReady: boolean;
}

/** Calculates the responsive right-column world X position for the 3D can on desktop. */
function getDesktopProductX(): number {
  if (typeof window === "undefined" || window.innerHeight === 0) return 1.55;
  const visibleWorldWidth = 4.029 * (window.innerWidth / window.innerHeight);
  return Math.min(1.65, visibleWorldWidth * 0.24);
}

/**
 * Sets up a single pinned ScrollTrigger (scrub: true) transitioning from the
 * light beige Hero view into the Product section as the user scrolls.
 * Writes scroll transforms ONLY to the 3D can's outerGroup (position, scale, rotation)
 * and keeps all scroll-scrubbed targets separate from flavour-change targets.
 */
export function useHeroScrollTransition({
  containerRef,
  canRef,
  isCanReady,
}: UseHeroScrollTransitionOptions) {
  useGSAP(
    () => {
      const container = containerRef.current;
      const outerGroup = canRef.current?.getOuterGroup();
      if (!container || !isCanReady || !outerGroup) return;

      const mm = gsap.matchMedia();

      // Shared builder for desktop & mobile scroll timelines
      const buildTimeline = (isDesktop: boolean) => {
        const heroLayer = container.querySelector("[data-hero-layer]");
        const heroLines = container.querySelectorAll("[data-hero-line]");
        const heroCues = container.querySelectorAll("[data-hero-cue]");
        const productBg = container.querySelector("[data-product-bg]");
        const productUi = container.querySelector("[data-product-ui]");
        const headlineScrollWrap = container.querySelector(
          "[data-headline-scroll-wrap]",
        );
        const particlesScrollWrap = container.querySelector(
          "[data-particles-scroll-wrap]",
        );

        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "+=140%",
            pin: true,
            anticipatePin: 1,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // 1. Hero headline & cues slide up and fade out (0.00 -> 0.40)
        if (heroLines.length > 0) {
          scrollTl.fromTo(
            heroLines,
            { yPercent: 0, opacity: 1 },
            {
              yPercent: -115,
              opacity: 0,
              duration: 0.34,
              stagger: 0.06,
              ease: "power2.inOut",
            },
            0,
          );
        }

        if (heroCues.length > 0) {
          scrollTl.fromTo(
            heroCues,
            { opacity: 1 },
            { opacity: 0, duration: 0.25, ease: "none" },
            0,
          );
        }

        // 2. Product background & UI rise cleanly in sync (0.05 -> 0.55) and hide Hero completely so no beige strip shows on scroll-back
        const risingLayers = [productBg, productUi].filter(Boolean);
        if (risingLayers.length > 0) {
          scrollTl.fromTo(
            risingLayers,
            { yPercent: 100 },
            { yPercent: 0, duration: 0.5, ease: "power2.inOut" },
            0.05,
          );
        }

        if (heroLayer) {
          scrollTl.fromTo(
            heroLayer,
            { autoAlpha: 1 },
            { autoAlpha: 0, duration: 0.12, ease: "none" },
            0.44,
          );
        }

        // 3. Animate the 3D can's OUTER group directly (position, scale, rotation)
        const startY = isDesktop ? -2.05 : -1.95;
        const endY = isDesktop ? -0.15 : 0.42;
        const startScale = isDesktop ? 1.05 : Number((1.05 * 0.7).toFixed(2));
        const endScale = isDesktop ? 0.92 : Number((0.92 * 0.62).toFixed(2));

        scrollTl.fromTo(
          outerGroup.position,
          { x: 0, y: startY, z: 0 },
          {
            x: () => (isDesktop ? getDesktopProductX() : 0),
            y: endY,
            z: 0,
            duration: 1,
            ease: "power2.inOut",
          },
          0,
        );

        scrollTl.fromTo(
          outerGroup.scale,
          { x: startScale, y: startScale, z: startScale },
          {
            x: endScale,
            y: endScale,
            z: endScale,
            duration: 1,
            ease: "power2.inOut",
          },
          0,
        );

        // Disable scroll-driven can rotation on mobile (< 768px) to keep mobile smooth
        if (isDesktop) {
          scrollTl.fromTo(
            outerGroup.rotation,
            { x: 0.08, y: -0.35, z: 0.05 },
            {
              x: 0.16,
              y: Math.PI * 2 - 0.18,
              z: -0.18,
              duration: 1,
              ease: "power2.inOut",
            },
            0,
          );
        } else {
          gsap.set(outerGroup.rotation, { x: 0.12, y: -0.18, z: -0.06 });
        }

        // 4. Reveal the product headline wrapper (separate from inner [data-headline-line])
        if (headlineScrollWrap) {
          scrollTl.fromTo(
            headlineScrollWrap,
            { yPercent: 25, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
            0.55,
          );
        }

        // 5. Reveal floating particles wrapper (separate from inner [data-particle-group])
        if (particlesScrollWrap) {
          scrollTl.fromTo(
            particlesScrollWrap,
            { opacity: 0 },
            { opacity: 1, duration: 0.4, ease: "power2.out" },
            0.6,
          );
        }
      };

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        buildTimeline(true);
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        buildTimeline(false);
      });

      // Reduced motion: skip scroll scrub/pinning and place the outer group in its Product pose
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const isDesktop = window.innerWidth >= 768;
        const endScale = isDesktop ? 0.92 : Number((0.92 * 0.62).toFixed(2));

        gsap.set(outerGroup.position, {
          x: isDesktop ? getDesktopProductX() : 0,
          y: isDesktop ? -0.15 : 0.42,
          z: 0,
        });
        gsap.set(outerGroup.scale, { x: endScale, y: endScale, z: endScale });
        gsap.set(outerGroup.rotation, { x: 0.16, y: -0.18, z: -0.18 });

        gsap.set("[data-hero-layer]", { autoAlpha: 0 });
        gsap.set("[data-product-bg]", { yPercent: 0 });
        gsap.set("[data-product-ui]", { yPercent: 0 });
        gsap.set("[data-headline-scroll-wrap]", { yPercent: 0, opacity: 1 });
        gsap.set("[data-particles-scroll-wrap]", { opacity: 1 });
      });

      // Call ScrollTrigger.refresh once fonts and page images have loaded
      let active = true;
      let handleLoad: (() => void) | null = null;

      const fontReady =
        typeof document !== "undefined" && "fonts" in document
          ? document.fonts.ready
          : Promise.resolve();

      const windowLoaded =
        typeof window !== "undefined" && document.readyState !== "complete"
          ? new Promise<void>((resolve) => {
              handleLoad = () => resolve();
              window.addEventListener("load", handleLoad, { once: true });
            })
          : Promise.resolve();

      Promise.all([fontReady, windowLoaded]).then(() => {
        if (!active) return;
        requestAnimationFrame(() => {
          if (active) ScrollTrigger.refresh();
        });
      });

      return () => {
        active = false;
        if (handleLoad) {
          window.removeEventListener("load", handleLoad);
        }
        mm.revert();
      };
    },
    { scope: containerRef, dependencies: [isCanReady], revertOnUpdate: true },
  );
}
