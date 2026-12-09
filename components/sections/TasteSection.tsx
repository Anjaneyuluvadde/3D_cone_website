"use client";

import { useRef } from "react";
import { BRAND_NAME, type Flavour } from "@/data/flavours";
import { useSectionReveal } from "@/hooks/useSectionReveal";

interface TasteSectionProps {
  /** Active flavour driving background colour, outlined display word, and taste note */
  flavour: Flavour;
}

/**
 * Taste notes section displaying one huge outlined word behind the oversized
 * centered 3D can (z-15 < z-20) and a concise tasting description below (z-30).
 */
export function TasteSection({ flavour }: TasteSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  const isLightBg = flavour.id === "golden-vanilla";
  const textColor = isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]";
  const mutedText = isLightBg ? "text-[#26110E]/85" : "text-[#F7EFE2]/85";
  const accentText = isLightBg ? "text-[#52200D]" : "text-[#FDE2B0]";
  const strokeColor = isLightBg
    ? "rgba(38, 17, 14, 0.35)"
    : "rgba(247, 239, 226, 0.32)";

  return (
    <section
      ref={sectionRef}
      id="taste"
      aria-label={`${BRAND_NAME} taste notes`}
      className={`relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden px-4 py-12 sm:px-8 lg:px-12 ${textColor}`}
    >
      {/* Background matched to active flavour colour (below fixed 3D can z-20) */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: flavour.bgColor }}
        className="absolute inset-0 z-10 border-t border-current/15"
      />

      {/* Huge outlined word positioned BEHIND the fixed 3D can (z-15 < z-20) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center select-none"
      >
        <span
          data-reveal
          style={{
            WebkitTextStroke: `2px ${strokeColor}`,
          }}
          className="font-black uppercase leading-none tracking-[0.04em] text-transparent text-[clamp(4.25rem,20vw,16rem)]"
        >
          {flavour.tasteWord}
        </span>
      </div>

      {/* Top eyebrow above the can */}
      <p
        data-reveal
        className={`relative z-30 text-xs font-bold uppercase tracking-[0.24em] ${accentText}`}
      >
        {BRAND_NAME} · Taste Notes
      </p>

      {/* Short tasting description left-aligned with a max-width so it stays clear of the centred can */}
      <div className="relative z-30 mt-auto w-full pb-4">
        <p className="sr-only">{flavour.tasteWord}</p>
        <p
          data-reveal
          className={`max-w-sm text-left text-sm sm:text-base font-medium leading-relaxed ${mutedText}`}
        >
          {flavour.tasteDescription}
        </p>
      </div>
    </section>
  );
}
