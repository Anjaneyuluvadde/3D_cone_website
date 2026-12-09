"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface ParticleConfig {
  id: string;
  src: string;
  size: number;
  startX: number;
  startY: number;
  initialRotation: number;
  driftX: number;
  driftY: number;
  driftDuration: number;
  spinDirection: 1 | -1;
  spinDuration: number;
  isFront: boolean;
  baseOpacity: number;
}

interface FloatingParticlesProps {
  /** Active flavour identifier used to regenerate random layouts on flavour swap */
  flavourId: string;
  /** Sprite image paths for the active flavour from data/flavours.ts */
  particleImages: string[];
}

const DESKTOP_COUNT = 18;
const MOBILE_COUNT = 5;

/**
 * Generates randomized particle specs strictly below CLAUDE.md's 30-particle limit.
 * Roughly 1/3 sit behind the 3D can (slightly blurred) and 2/3 sit in front.
 */
function buildParticles(
  flavourId: string,
  images: string[],
  isDesktop: boolean,
): ParticleConfig[] {
  const count = isDesktop ? DESKTOP_COUNT : MOBILE_COUNT;
  const backCount = Math.round(count / 3); // 6 on desktop, 2 on mobile

  return Array.from({ length: count }, (_, index) => {
    const isFront = index >= backCount;
    const minSize = isDesktop ? (isFront ? 34 : 26) : isFront ? 24 : 20;
    const maxSize = isDesktop ? (isFront ? 68 : 48) : isFront ? 44 : 34;

    return {
      id: `${flavourId}-${isDesktop ? "d" : "m"}-${index}`,
      src: images[index % images.length],
      size: Math.round(minSize + Math.random() * (maxSize - minSize)),
      startX: 6 + Math.random() * 82,
      startY: 6 + Math.random() * 80,
      initialRotation: Math.round(Math.random() * 360),
      driftX: (Math.random() - 0.5) * (isDesktop ? 44 : 26),
      driftY: (Math.random() - 0.5) * (isDesktop ? 44 : 26),
      driftDuration: 3.5 + Math.random() * 3.5,
      spinDirection: Math.random() > 0.5 ? 1 : -1,
      spinDuration: 9 + Math.random() * 14,
      isFront,
      baseOpacity: isFront ? 0.85 + Math.random() * 0.15 : 0.55 + Math.random() * 0.2,
    };
  });
}

/**
 * Floating ingredient sprite particles layered behind (z-32, blurred) and in front
 * of (z-37) the 3D aluminium can. Animates only transform and opacity, lazy-loads
 * sprite images, respects prefers-reduced-motion, and pauses when the tab is hidden.
 */
export function FloatingParticles({
  flavourId,
  particleImages,
}: FloatingParticlesProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tweensRef = useRef<gsap.core.Tween[]>([]);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [particles, setParticles] = useState<ParticleConfig[]>([]);

  // Detect desktop vs mobile viewport and reduced-motion preference on the client
  useEffect(() => {
    const viewportQuery = window.matchMedia("(min-width: 768px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateViewport = () => setIsDesktop(viewportQuery.matches);
    const updateMotion = () => setPrefersReducedMotion(motionQuery.matches);

    updateViewport();
    updateMotion();

    viewportQuery.addEventListener("change", updateViewport);
    motionQuery.addEventListener("change", updateMotion);

    return () => {
      viewportQuery.removeEventListener("change", updateViewport);
      motionQuery.removeEventListener("change", updateMotion);
    };
  }, []);

  // Randomise particle positions, sizes, drift, and rotation speeds per flavour & viewport
  useEffect(() => {
    if (
      isDesktop === null ||
      prefersReducedMotion ||
      particleImages.length === 0
    ) {
      setParticles([]);
      return;
    }
    setParticles(buildParticles(flavourId, particleImages, isDesktop));
  }, [flavourId, particleImages, isDesktop, prefersReducedMotion]);

  // Animate each particle's drift and rotation using GSAP (transform only)
  useGSAP(
    () => {
      tweensRef.current.forEach((tween) => tween.kill());
      tweensRef.current = [];

      if (particles.length === 0) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const elements =
        wrapperRef.current?.querySelectorAll<HTMLElement>("[data-particle]");
      if (!elements || elements.length === 0) return;

      elements.forEach((el, index) => {
        const config = particles[index];
        if (!config) return;

        // Set starting rotation via GSAP transform
        gsap.set(el, { rotation: config.initialRotation });

        if (prefersReducedMotion) return;

        // Gentle back-and-forth float (transform only: x, y)
        const driftTween = gsap.to(el, {
          x: config.driftX,
          y: config.driftY,
          duration: config.driftDuration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // Continuous slow spin (transform only: rotation)
        const spinTween = gsap.to(el, {
          rotation: `+=${config.spinDirection * 360}`,
          duration: config.spinDuration,
          repeat: -1,
          ease: "none",
        });

        tweensRef.current.push(driftTween, spinTween);
      });

      // Pause right away if the tab started hidden
      if (typeof document !== "undefined" && document.hidden) {
        tweensRef.current.forEach((tween) => tween.pause());
      }

      return () => {
        tweensRef.current.forEach((tween) => tween.kill());
        tweensRef.current = [];
      };
    },
    { scope: wrapperRef, dependencies: [particles] },
  );

  // Pause all particle animations when the browser tab is hidden, resume when visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      const hidden = document.hidden;
      tweensRef.current.forEach((tween) => {
        if (hidden) {
          tween.pause();
        } else {
          tween.resume();
        }
      });
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Disable particles completely when prefers-reduced-motion: reduce is active
  if (prefersReducedMotion) return null;

  const backParticles = particles.filter((particle) => !particle.isFront);
  const frontParticles = particles.filter((particle) => particle.isFront);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      {/* Back layer (~1/3 of sprites): behind the fixed 3D can (z-20) and slightly blurred */}
      <div data-particle-group className="absolute inset-0 z-[18]">
        {backParticles.map((particle) => (
          <Image
            key={particle.id}
            data-particle
            src={particle.src}
            alt=""
            width={particle.size}
            height={particle.size}
            sizes={`${particle.size}px`}
            style={{
              left: `${particle.startX}%`,
              top: `${particle.startY}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.baseOpacity,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 object-contain blur-[2px] will-change-transform"
          />
        ))}
      </div>

      {/* Front layer (~2/3 of sprites): crisp and positioned in front of the fixed 3D can (z-20) */}
      <div data-particle-group className="absolute inset-0 z-[25]">
        {frontParticles.map((particle) => (
          <Image
            key={particle.id}
            data-particle
            src={particle.src}
            alt=""
            width={particle.size}
            height={particle.size}
            sizes={`${particle.size}px`}
            style={{
              left: `${particle.startX}%`,
              top: `${particle.startY}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.baseOpacity,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 object-contain will-change-transform"
          />
        ))}
      </div>
    </div>
  );
}
