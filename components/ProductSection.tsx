"use client";

import { useCallback, useRef, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { flavours } from "@/data/flavours";
import { useHeroScrollTransition } from "@/hooks/useHeroScrollTransition";
import { HeroOverlay } from "@/components/HeroOverlay";
import { TopNav } from "@/components/TopNav";
import { BuyCard } from "@/components/BuyCard";
import type { CanSceneHandle } from "@/components/CanScene";
import { FloatingParticles } from "@/components/FloatingParticles";
import { SpecRow } from "@/components/SpecRow";
import { FlavourThumbnails } from "@/components/FlavourThumbnails";

gsap.registerPlugin(useGSAP);

interface ProductSectionProps {
  /** Index of the active flavour from data/flavours.ts */
  activeFlavourIndex: number;
  /** Updates the active flavour index at the midpoint of the spin/wipe */
  onChangeFlavour: (nextIndex: number) => void;
  /** Shared ref to the page-level fixed CanScene */
  canRef: RefObject<CanSceneHandle | null>;
  /** True once the Three.js can groups have mounted */
  isCanReady: boolean;
}

/**
 * Pinned 100svh Hero -> Product section.
 * Layering keeps section backgrounds (z-0..z-15) behind the fixed 3D can canvas (z-20)
 * and all UI copy/controls (z-30) in front of the fixed 3D can canvas.
 */
export function ProductSection({
  activeFlavourIndex,
  onChangeFlavour,
  canRef,
  isCanReady,
}: ProductSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const wipePanelRef = useRef<HTMLDivElement>(null);
  const lockLayerRef = useRef<HTMLDivElement>(null);

  // Separate timeline & lock refs exclusively for thumbnail flavour changes
  const flavourTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const unlockTimerRef = useRef<gsap.core.Tween | null>(null);
  const isFlavourAnimatingRef = useRef(false);

  const activeFlavour = flavours[activeFlavourIndex];
  const isLightBg = activeFlavour.id === "golden-vanilla";
  const headlineLines = activeFlavour.headline.split("\n");

  // Single pinned ScrollTrigger driving Hero -> Product and the can's OUTER group
  useHeroScrollTransition({ containerRef, canRef, isCanReady });

  // Safely unlocks thumbnail clicks and clears the fallback timer
  const unlockFlavourTransition = useCallback(() => {
    unlockTimerRef.current?.kill();
    unlockTimerRef.current = null;
    isFlavourAnimatingRef.current = false;
    flavourTimelineRef.current = null;
    if (lockLayerRef.current) {
      gsap.set(lockLayerRef.current, { pointerEvents: "none" });
    }
  }, []);

  // Register GSAP context on mount and kill any active flavour timeline/timer on unmount
  const { contextSafe } = useGSAP(
    () => {
      if (wipePanelRef.current) {
        gsap.set(wipePanelRef.current, { scaleX: 0 });
      }
      return () => {
        flavourTimelineRef.current?.kill();
        unlockFlavourTransition();
      };
    },
    { scope: containerRef },
  );

  // Separate ~1.2s GSAP timeline for flavour changes (writes ONLY to the can's INNER group)
  const handleSelectFlavour = contextSafe((nextIndex: number) => {
    console.log("[VADDE] Thumbnail clicked:", {
      nextIndex,
      flavour: flavours[nextIndex]?.name,
      activeFlavourIndex,
      isFlavourAnimating: isFlavourAnimatingRef.current,
    });

    if (isFlavourAnimatingRef.current || nextIndex === activeFlavourIndex) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      canRef.current?.setLabel(flavours[nextIndex].labelImage);
      onChangeFlavour(nextIndex);
      return;
    }

    const panel = wipePanelRef.current;
    const lockLayer = lockLayerRef.current;
    const lines = containerRef.current?.querySelectorAll("[data-headline-line]");
    const particleGroups = containerRef.current?.querySelectorAll(
      "[data-particle-group]",
    );
    const innerGroup = canRef.current?.getInnerGroup();
    const nextFlavour = flavours[nextIndex];

    isFlavourAnimatingRef.current = true;
    if (lockLayer) gsap.set(lockLayer, { pointerEvents: "auto" });

    flavourTimelineRef.current?.kill();
    unlockTimerRef.current?.kill();
    unlockTimerRef.current = gsap.delayedCall(1.5, unlockFlavourTransition);

    const masterTl = gsap.timeline({
      onComplete: () => {
        if (innerGroup) innerGroup.rotation.y = 0;
        unlockFlavourTransition();
      },
      onInterrupt: () => {
        if (innerGroup) innerGroup.rotation.y = 0;
        unlockFlavourTransition();
      },
    });
    flavourTimelineRef.current = masterTl;

    // 1. Colour wipe sweeps left to right behind the fixed 3D can (z-15 < z-20)
    if (panel) {
      masterTl.set(
        panel,
        {
          backgroundColor: nextFlavour.bgColor,
          transformOrigin: "left center",
          scaleX: 0,
        },
        0,
      );
      masterTl.to(
        panel,
        {
          scaleX: 1,
          duration: 0.52,
          ease: "power3.inOut",
        },
        0,
      );
    }

    // 2. Old headline lines and old particles fade/slide out during wipe enter
    if (lines && lines.length > 0) {
      masterTl.to(
        lines,
        {
          yPercent: -110,
          opacity: 0,
          duration: 0.28,
          stagger: 0.08,
          ease: "power3.inOut",
        },
        0,
      );
    }

    if (particleGroups && particleGroups.length > 0) {
      masterTl.to(
        particleGroups,
        {
          opacity: 0,
          duration: 0.34,
          ease: "power3.inOut",
        },
        0,
      );
    }

    // 3. Spin the can's INNER group one full 360-degree turn on Y (never touches outerGroup)
    if (innerGroup) {
      masterTl.fromTo(
        innerGroup.rotation,
        { y: 0 },
        {
          y: Math.PI * 2,
          duration: 1.2,
          ease: "power3.inOut",
        },
        0,
      );
    }

    // 4. Midpoint (t = 0.60s): swap flavour state & label texture while facing away
    masterTl.call(
      () => {
        canRef.current?.setLabel(nextFlavour.labelImage);
        onChangeFlavour(nextIndex);
      },
      [],
      0.6,
    );

    // 5. Exit wipe to the right and reveal new headline lines + new particles (0.66s -> 1.20s)
    if (lines && lines.length > 0) {
      masterTl.set(lines, { yPercent: 110, opacity: 0 }, 0.66);
    }

    if (panel) {
      masterTl.set(panel, { transformOrigin: "right center" }, 0.66);
      masterTl.to(
        panel,
        {
          scaleX: 0,
          duration: 0.54,
          ease: "power3.inOut",
        },
        0.66,
      );
    }

    if (lines && lines.length > 0) {
      masterTl.to(
        lines,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.08,
          ease: "power3.inOut",
        },
        0.78,
      );
    }

    if (particleGroups && particleGroups.length > 0) {
      masterTl.to(
        particleGroups,
        {
          opacity: 1,
          duration: 0.48,
          ease: "power3.inOut",
        },
        0.7,
      );
    }
  });

  return (
    <section
      ref={containerRef}
      aria-label={`${activeFlavour.name} product showcase`}
      style={{ backgroundColor: flavours[activeFlavourIndex].bgColor }}
      className="relative h-screen w-full overflow-hidden"
    >
      {/* Initial Hero layer (background z-0, copy z-30) */}
      <HeroOverlay />

      {/* Product background layer (z-10: above Hero bg, below fixed 3D can z-20) */}
      <div
        data-product-bg
        aria-hidden="true"
        style={{ backgroundColor: flavours[activeFlavourIndex].bgColor }}
        className="pointer-events-none absolute inset-x-0 -inset-y-1 z-10 will-change-transform"
      />

      {/* Flavour-change colour wipe overlay (z-15: above product bg, below fixed 3D can z-20) */}
      <div
        ref={wipePanelRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] origin-left will-change-transform"
      />

      {/* Depth-layered particles (back z-18 behind can, front z-25 in front of can) */}
      <div
        data-particles-scroll-wrap
        className="pointer-events-none absolute inset-x-0 top-[22%] bottom-[26%] md:inset-y-[14%] md:left-1/2 md:right-0"
      >
        <FloatingParticles
          flavourId={activeFlavour.id}
          particleImages={activeFlavour.particleImages}
        />
      </div>

      {/* Product UI layer (z-30: above fixed 3D can z-20, rising in sync with product bg) */}
      <div
        data-product-ui
        className={`relative z-30 flex h-full w-full flex-col justify-between px-4 py-3 sm:px-8 sm:py-5 lg:px-12 lg:py-6 will-change-transform ${
          isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]"
        }`}
      >
        <TopNav isLightBg={isLightBg} />

        <div className="my-2 sm:my-4 flex min-h-0 flex-1 flex-col gap-2.5 md:grid md:grid-cols-12 md:grid-rows-[auto_minmax(0,1fr)_auto] md:gap-x-8 md:gap-y-4">
          <div
            data-headline-scroll-wrap
            className="order-1 md:col-span-6 md:col-start-1 md:row-span-2 md:row-start-1 md:self-center will-change-transform"
          >
            <h1 className="font-black uppercase leading-[0.98] tracking-[0.01em] text-[clamp(1.5rem,7.2vw,3.25rem)] md:text-[clamp(2.75rem,5.4vw,5.75rem)]">
              {headlineLines.map((line, index) => (
                <span
                  key={index}
                  className="block overflow-hidden py-[0.03em]"
                >
                  <span
                    data-headline-line
                    className="block will-change-transform"
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <div className="order-3 md:order-none md:col-span-6 md:col-start-7 md:row-start-1 md:justify-self-end">
            <BuyCard flavour={activeFlavour} />
          </div>

          <div
            aria-hidden="true"
            className="order-2 min-h-[160px] flex-1 md:order-none md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-2"
          />

          <div className="order-4 md:order-none md:col-span-6 md:col-start-1 md:row-start-3 md:self-end">
            <SpecRow specs={activeFlavour.specs} isLightBg={isLightBg} />
          </div>
        </div>

        <FlavourThumbnails
          flavours={flavours}
          activeFlavourIndex={activeFlavourIndex}
          onSelectFlavour={handleSelectFlavour}
          isLightBg={isLightBg}
        />
      </div>

      {/* Transparent click blocker active only while the 1.2s flavour timeline runs */}
      <div
        ref={lockLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-50"
      />
    </section>
  );
}
