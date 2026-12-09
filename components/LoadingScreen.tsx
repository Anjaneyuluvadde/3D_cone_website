"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BRAND_NAME, flavours } from "@/data/flavours";

gsap.registerPlugin(useGSAP);

interface LoadingScreenProps {
  /** Called after fonts, label textures, and first-flavour sprites finish loading */
  onReady?: () => void;
}

/**
 * Preloads and decodes an image path so switching flavours never hitches.
 */
function preloadAsset(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

/**
 * Short full-screen loading overlay with live percentage progress while
 * fonts, all flavour label textures, and the first flavour's sprites load.
 */
export function LoadingScreen({ onReady }: LoadingScreenProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Track loading progress across fonts + label textures + first flavour's sprites
  useEffect(() => {
    let active = true;

    const labelAssets = flavours.map((flavour) => flavour.labelImage);
    const allParticleSprites = flavours.flatMap(
      (flavour) => flavour.particleImages,
    );
    const uniqueImages = Array.from(
      new Set([...labelAssets, ...allParticleSprites]),
    );
    const totalTasks = 1 + uniqueImages.length; // 1 font task + image tasks
    let completed = 0;

    const markTaskDone = () => {
      if (!active) return;
      completed += 1;
      const nextPercent = Math.min(
        100,
        Math.round((completed / totalTasks) * 100),
      );
      setPercent(nextPercent);
      if (completed >= totalTasks) {
        setIsExiting(true);
      }
    };

    const fontPromise =
      "fonts" in document ? document.fonts.ready : Promise.resolve();
    fontPromise.then(markTaskDone);

    uniqueImages.forEach((src) => {
      preloadAsset(src).then(markTaskDone);
    });

    // Safety fallback so slow/offline requests never trap the loading screen
    const fallbackTimer = window.setTimeout(() => {
      if (active) {
        setPercent(100);
        setIsExiting(true);
      }
    }, 4500);

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  // Fade out cleanly once 100% is reached (instant when prefers-reduced-motion is enabled)
  useGSAP(
    () => {
      if (!isExiting || isDone) return;

      const finish = () => {
        setIsDone(true);
        onReady?.();
      };

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (prefersReducedMotion || !overlayRef.current) {
        finish();
        return;
      }

      const tween = gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.35,
        delay: 0.12,
        ease: "power2.out",
        onComplete: finish,
      });

      return () => {
        tween.kill();
      };
    },
    { scope: overlayRef, dependencies: [isExiting, isDone] },
  );

  if (isDone) return null;

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${BRAND_NAME}: ${percent}%`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F4EDE2] px-6 text-[#26110E] will-change-[opacity]"
    >
      <p className="text-lg sm:text-2xl font-black uppercase tracking-[0.26em]">
        {BRAND_NAME}
      </p>

      {/* Slim transform-only progress bar */}
      <div className="mt-4 h-[2px] w-44 sm:w-56 overflow-hidden rounded-full bg-[#26110E]/15">
        <div
          style={{ transform: `scaleX(${percent / 100})` }}
          className="h-full w-full origin-left bg-[#26110E] will-change-transform"
        />
      </div>

      <p className="mt-2.5 text-xs font-bold tabular-nums tracking-[0.2em] text-[#26110E]/75">
        {percent}%
      </p>
    </div>
  );
}
