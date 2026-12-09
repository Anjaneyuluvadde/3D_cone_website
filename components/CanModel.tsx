"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { flavours } from "@/data/flavours";

// Collect all label paths once so textures stay preloaded and ready for instant midpoint swaps
const LABEL_PATHS = flavours.map((flavour) => flavour.labelImage);

export interface CanHandle {
  /** Returns the outer Three.js Group controlled exclusively by scroll animations */
  getOuterGroup: () => THREE.Group | null;
  /** Returns the inner Three.js Group controlled by flavour spin, idle float, and label swap */
  getInnerGroup: () => THREE.Group | null;
  /** Immediately swaps the body material's texture map (used at the 180-degree spin midpoint) */
  setLabel: (labelPath: string) => void;
}

interface CanModelProps {
  /** Path to the active flavour's wrap-around label image inside public/labels */
  labelImage: string;
  /** Fires once the outer and inner Three.js groups are mounted */
  onReady?: () => void;
}

/**
 * Procedural 3D aluminium beverage can structured as two strictly separated nested groups:
 * - Outer group: controlled ONLY by scroll (position, scale, rotation exposed via ref).
 * - Inner group: controlled ONLY by the flavour-change 360-degree Y spin, idle float,
 *   and label texture swap.
 */
export const CanModel = forwardRef<CanHandle, CanModelProps>(function CanModel(
  { labelImage, onReady },
  ref,
) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const innerGroupRef = useRef<THREE.Group>(null);
  const bodyMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const prefersReducedMotionRef = useRef(false);
  const invalidate = useThree((state) => state.invalidate);

  // Load all three flavour label textures upfront so midpoint swaps never suspend or flicker
  const loadedTextures = useTexture(LABEL_PATHS);

  // Configure sRGB colour space and anisotropy once when textures are ready
  useEffect(() => {
    loadedTextures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    });
  }, [loadedTextures]);

  // Notify parent once the Three.js groups are mounted so GSAP can bind to outerGroup
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  // Respect the user's reduced-motion preference for the idle float animation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotionRef.current = mediaQuery.matches;

    const handleChange = (event: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = event.matches;
      invalidate();
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [invalidate]);

  // Resolve the active texture from the preloaded list
  const activeTextureIndex = Math.max(0, LABEL_PATHS.indexOf(labelImage));
  const activeTexture = loadedTextures[activeTextureIndex];

  // Keep body material map synced whenever labelImage changes (e.g. initial render or reduced motion)
  useEffect(() => {
    if (bodyMaterialRef.current && activeTexture) {
      bodyMaterialRef.current.map = activeTexture;
      bodyMaterialRef.current.needsUpdate = true;
      invalidate();
    }
  }, [activeTexture, invalidate]);

  // Expose outer group (for scroll), inner group (for flavour spin), and label swapper
  useImperativeHandle(
    ref,
    () => ({
      getOuterGroup: () => outerGroupRef.current,
      getInnerGroup: () => innerGroupRef.current,
      setLabel: (nextPath: string) => {
        const index = LABEL_PATHS.indexOf(nextPath);
        if (index !== -1 && bodyMaterialRef.current) {
          bodyMaterialRef.current.map = loadedTextures[index];
          bodyMaterialRef.current.needsUpdate = true;
          invalidate();
        }
      },
    }),
    [loadedTextures, invalidate],
  );

  // Gentle idle float on the inner group ONLY (never writes to outerGroup; zero allocations)
  useFrame((state) => {
    const innerGroup = innerGroupRef.current;
    if (!innerGroup || prefersReducedMotionRef.current) return;

    const t = state.clock.elapsedTime;
    innerGroup.position.y = Math.sin(t * 1.4) * 0.05;
    innerGroup.rotation.z = Math.sin(t * 0.9) * 0.025;
  });

  return (
    // Outer group: controlled ONLY by scroll (position, scale, rotation)
    <group
      ref={outerGroupRef}
      position={[0, -2.05, 0]}
      scale={[1.05, 1.05, 1.05]}
      rotation={[0.08, -0.35, 0.05]}
    >
      {/* Inner group: controlled ONLY by flavour spin, idle float, and label swap */}
      <group ref={innerGroupRef}>
        {/* Main cylindrical body (open-ended so the label only wraps the curved wall) */}
        <mesh rotation={[0, Math.PI, 0]}>
          <cylinderGeometry args={[0.86, 0.86, 2.55, 64, 1, true]} />
          <meshStandardMaterial
            ref={bodyMaterialRef}
            map={activeTexture}
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>

        {/* Tapered upper shoulder narrowing toward the top lip */}
        <mesh position={[0, 1.385, 0]}>
          <cylinderGeometry args={[0.77, 0.86, 0.22, 64, 1, true]} />
          <meshStandardMaterial
            color="#dde2e7"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>

        {/* Narrow top lip ring */}
        <mesh position={[0, 1.515, 0]}>
          <cylinderGeometry args={[0.785, 0.77, 0.05, 64]} />
          <meshStandardMaterial
            color="#e4e8ec"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>

        {/* Flat metallic lid */}
        <mesh position={[0, 1.525, 0]}>
          <cylinderGeometry args={[0.755, 0.755, 0.02, 64]} />
          <meshStandardMaterial
            color="#d5dbe0"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>

        {/* Tapered lower chime narrowing toward the bottom lip */}
        <mesh position={[0, -1.375, 0]}>
          <cylinderGeometry args={[0.86, 0.75, 0.2, 64, 1, true]} />
          <meshStandardMaterial
            color="#d6dce1"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>

        {/* Narrow bottom lip */}
        <mesh position={[0, -1.495, 0]}>
          <cylinderGeometry args={[0.75, 0.73, 0.04, 64]} />
          <meshStandardMaterial
            color="#cfd5db"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
});
