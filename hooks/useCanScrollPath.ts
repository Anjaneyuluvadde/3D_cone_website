"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { CanSceneHandle } from "@/components/CanScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface CanWaypoint {
  /** Target section selector entered on scroll */
  sectionId: string;
  /** World X position of the outer can group on desktop */
  x: number;
  /** World Y position of the outer can group */
  y: number;
  /** Uniform scale of the outer can group on desktop */
  scale: number;
  /** Y-axis rotation (radians) of the outer can group */
  rotationY: number;
}

/**
 * Editable scroll-path waypoints for the OUTER 3D can group as each section enters.
 * Tweak x, y, scale, or rotationY here without touching any timeline logic.
 */
const CAN_SECTION_PATH: CanWaypoint[] = [
  {
    sectionId: "#ingredients",
    x: -2.2,
    y: 0,
    scale: 0.9,
    rotationY: 0.4,
  },
  {
    sectionId: "#taste",
    x: 0,
    y: 0.14,
    scale: 1.05,
    rotationY: 6.28,
  },
  {
    sectionId: "#nutrition",
    x: 2.2,
    y: 0,
    scale: 1.0,
    rotationY: 3.14,
  },
  {
    sectionId: "#buy",
    x: 0,
    y: -0.88,
    scale: 0.64,
    rotationY: 0,
  },
];

interface UseCanScrollPathOptions {
  /** Ref to the fixed CanScene exposing getOuterGroup() */
  canRef: RefObject<CanSceneHandle | null>;
  /** True once the Three.js outerGroup has mounted */
  isCanReady: boolean;
}

/** Calculates the responsive right-column X position where the Product section leaves the can. */
function getDesktopProductX(): number {
  if (typeof window === "undefined" || window.innerHeight === 0) return 1.55;
  const visibleWorldWidth = 4.029 * (window.innerWidth / window.innerHeight);
  return Math.min(1.65, visibleWorldWidth * 0.24);
}

/**
 * Drives the 3D can's OUTER group across Ingredients, Taste, Nutrition, and Buy
 * using one scrubbed GSAP ScrollTrigger timeline per section transition (scrub: 1).
 * Reverses cleanly on scroll up and skips motion under prefers-reduced-motion.
 */
export function useCanScrollPath({
  canRef,
  isCanReady,
}: UseCanScrollPathOptions) {
  useGSAP(
    () => {
      const outerGroup = canRef.current?.getOuterGroup();
      if (!isCanReady || !outerGroup) return;

      const mm = gsap.matchMedia();

      // Build one scrubbed ScrollTrigger timeline per section transition
      const buildSectionTimelines = (isDesktop: boolean) => {
        // On mobile (< 768px): keep centred (x: 0), scaled down, and clear of text
        const mobileYMap: Record<string, number> = {
          "#ingredients": 0.92,
          "#taste": 0.2,
          "#nutrition": 0.92,
          "#buy": -1.08,
        };

        const mapPose = (waypoint: CanWaypoint) => ({
          x: isDesktop ? waypoint.x : 0,
          y: isDesktop ? waypoint.y : (mobileYMap[waypoint.sectionId] ?? 0),
          scale: isDesktop
            ? waypoint.scale
            : waypoint.sectionId === "#buy"
              ? 0.5
              : Number((waypoint.scale * 0.7).toFixed(2)),
          rotX: 0.08,
          rotY: waypoint.rotationY,
          rotZ: 0,
        });

        // Starting pose matching where the Product section ScrollTrigger finishes
        const productEndPose = {
          x: isDesktop ? getDesktopProductX() : 0,
          y: isDesktop ? -0.15 : 0.42,
          scale: isDesktop ? 0.92 : Number((0.92 * 0.62).toFixed(2)),
          rotX: isDesktop ? 0.16 : 0.12,
          rotY: isDesktop ? Math.PI * 2 - 0.18 : -0.18,
          rotZ: isDesktop ? -0.18 : -0.06,
        };

        CAN_SECTION_PATH.forEach((waypoint, index) => {
          const triggerEl = document.querySelector(waypoint.sectionId);
          if (!triggerEl) return;

          const fromPose =
            index === 0
              ? productEndPose
              : mapPose(CAN_SECTION_PATH[index - 1]);
          const toPose = mapPose(waypoint);

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: triggerEl,
              start: "top bottom",
              end: "top top",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });

          // Animate position and scale on the OUTER group only (no autoplay)
          tl.fromTo(
            outerGroup.position,
            {
              x: fromPose.x,
              y: fromPose.y,
              z: 0,
            },
            {
              x: toPose.x,
              y: toPose.y,
              z: 0,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0,
          );

          tl.fromTo(
            outerGroup.scale,
            { x: fromPose.scale, y: fromPose.scale, z: fromPose.scale },
            {
              x: toPose.scale,
              y: toPose.scale,
              z: toPose.scale,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0,
          );

          // Animate rotation on desktop; disable scroll rotation on mobile to keep scrolling smooth
          if (isDesktop) {
            tl.fromTo(
              outerGroup.rotation,
              { x: fromPose.rotX, y: fromPose.rotY, z: fromPose.rotZ },
              {
                x: toPose.rotX,
                y: toPose.rotY,
                z: toPose.rotZ,
                ease: "power2.inOut",
                immediateRender: false,
              },
              0,
            );
          }
        });
      };

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          buildSectionTimelines(true);
        },
      );

      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          buildSectionTimelines(false);
        },
      );

      // Refresh ScrollTrigger measurements once fonts and images finish loading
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
    { dependencies: [isCanReady], revertOnUpdate: true },
  );
}
