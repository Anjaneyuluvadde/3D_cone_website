"use client";

import { forwardRef, Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { CanModel, type CanHandle } from "@/components/CanModel";

export type CanSceneHandle = CanHandle;

interface CanSceneProps {
  /** Active flavour label image path passed down to the 3D can */
  labelImage: string;
  /** Fires once the 3D can groups have mounted inside the R3F tree */
  onReady?: () => void;
}

/**
 * Single fixed full-screen React Three Fiber canvas (position: fixed, pointer-events: none,
 * z-20 so it stays behind UI at z-30 and above section backgrounds at z-0..z-15).
 * Remains mounted across the entire page scroll.
 */
export const CanScene = forwardRef<CanSceneHandle, CanSceneProps>(
  function CanScene({ labelImage, onReady }, ref) {
    const [isTabVisible, setIsTabVisible] = useState(true);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

    // Pause WebGL frame loop when the browser tab is hidden; drop to demand under reduced motion
    useEffect(() => {
      const handleVisibilityChange = () => {
        setIsTabVisible(!document.hidden);
      };
      setIsTabVisible(!document.hidden);
      document.addEventListener("visibilitychange", handleVisibilityChange);

      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      const updateMotion = () => setPrefersReducedMotion(motionQuery.matches);
      updateMotion();
      motionQuery.addEventListener("change", updateMotion);

      return () => {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange,
        );
        motionQuery.removeEventListener("change", updateMotion);
      };
    }, []);

    const frameloop = !isTabVisible
      ? "never"
      : prefersReducedMotion
        ? "demand"
        : "always";

    return (
      <div className="pointer-events-none fixed inset-0 z-20">
        <Canvas
          frameloop={frameloop}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
          camera={{ position: [0, 0, 6.2], fov: 36 }}
          style={{ pointerEvents: "none" }}
          className="h-full w-full"
        >
          {/* Soft ambient lift + angled key light for clean product highlights */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[4, 5, 5]}
            intensity={1.6}
            color="#fff7ec"
          />

          {/* Studio HDRI reflections across the metallic cylinder and rims */}
          <Suspense fallback={null}>
            <Environment preset="studio" />
            <CanModel ref={ref} labelImage={labelImage} onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
    );
  },
);
