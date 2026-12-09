"use client";

import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { flavours } from "@/data/flavours";
import { LoadingScreen } from "@/components/LoadingScreen";
import { CanScene, type CanSceneHandle } from "@/components/CanScene";
import { ProductSection } from "@/components/ProductSection";
import { IngredientsSection } from "@/components/sections/IngredientsSection";
import { TasteSection } from "@/components/sections/TasteSection";
import { NutritionSection } from "@/components/sections/NutritionSection";
import { BuySection } from "@/components/sections/BuySection";
import { useCanScrollPath } from "@/hooks/useCanScrollPath";

gsap.registerPlugin(useGSAP);

/**
 * Page-level orchestrator keeping ONE fixed full-screen 3D can canvas mounted
 * across the entire page scroll while coordinating flavour state and all 5 sections.
 */
export function CanExperience() {
  const [activeFlavourIndex, setActiveFlavourIndex] = useState(0);
  const [isCanReady, setIsCanReady] = useState(false);
  const canRef = useRef<CanSceneHandle>(null);
  const buySpinTlRef = useRef<gsap.core.Timeline | null>(null);
  const isBuySpinningRef = useRef(false);

  const activeFlavour = flavours[activeFlavourIndex];

  // Scroll-driven OUTER group path across Ingredients -> Taste -> Nutrition -> Buy
  useCanScrollPath({ canRef, isCanReady });

  const handleCanReady = useCallback(() => {
    setIsCanReady(true);
  }, []);

  const handleLoadingReady = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const { contextSafe } = useGSAP(() => {
    return () => {
      buySpinTlRef.current?.kill();
      buySpinTlRef.current = null;
      isBuySpinningRef.current = false;
    };
  });

  // Flavour switcher used by the bottom Buy section (keeps ProductSection's switcher untouched)
  const handleBuyFlavourSelect = contextSafe((nextIndex: number) => {
    if (isBuySpinningRef.current || nextIndex === activeFlavourIndex) return;

    const nextFlavour = flavours[nextIndex];
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const innerGroup = canRef.current?.getInnerGroup();
    if (prefersReducedMotion || !innerGroup) {
      canRef.current?.setLabel(nextFlavour.labelImage);
      setActiveFlavourIndex(nextIndex);
      return;
    }

    isBuySpinningRef.current = true;
    buySpinTlRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        innerGroup.rotation.y = 0;
        isBuySpinningRef.current = false;
        buySpinTlRef.current = null;
      },
      onInterrupt: () => {
        innerGroup.rotation.y = 0;
        isBuySpinningRef.current = false;
        buySpinTlRef.current = null;
      },
    });
    buySpinTlRef.current = tl;

    tl.fromTo(
      innerGroup.rotation,
      { y: 0 },
      { y: Math.PI * 2, duration: 0.85, ease: "power3.inOut" },
      0,
    );

    tl.call(
      () => {
        canRef.current?.setLabel(nextFlavour.labelImage);
        setActiveFlavourIndex(nextIndex);
      },
      [],
      0.425,
    );
  });

  return (
    <>
      {/* Loading overlay waiting for fonts, label textures, and first sprites */}
      <LoadingScreen onReady={handleLoadingReady} />

      {/* Single fixed full-screen 3D can canvas (z-20: above section backgrounds, behind UI) */}
      <CanScene
        ref={canRef}
        labelImage={activeFlavour.labelImage}
        onReady={handleCanReady}
      />

      {/* Scrollable page content */}
      <main>
        <ProductSection
          activeFlavourIndex={activeFlavourIndex}
          onChangeFlavour={setActiveFlavourIndex}
          canRef={canRef}
          isCanReady={isCanReady}
        />
        <IngredientsSection flavour={activeFlavour} />
        <TasteSection flavour={activeFlavour} />
        <NutritionSection flavour={activeFlavour} />
        <BuySection
          flavours={flavours}
          activeFlavourIndex={activeFlavourIndex}
          onSelectFlavour={handleBuyFlavourSelect}
        />
      </main>
    </>
  );
}
