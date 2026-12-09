"use client";

import { useRef } from "react";
import { BRAND_NAME, type Flavour } from "@/data/flavours";
import { useSectionReveal } from "@/hooks/useSectionReveal";

interface IngredientsSectionProps {
  /** Active flavour driving background colour, contrast, and ingredient blocks */
  flavour: Flavour;
}

/**
 * Ingredients section with content positioned on the right (keeping the left clear
 * for the 3D can at x = -2.2). Animates text in via GSAP transform + opacity on enter.
 */
export function IngredientsSection({ flavour }: IngredientsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  const isLightBg = flavour.id === "golden-vanilla";
  const textColor = isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]";
  const mutedText = isLightBg ? "text-[#26110E]/85" : "text-[#F7EFE2]/85";
  const accentText = isLightBg ? "text-[#52200D]" : "text-[#FDE2B0]";
  const cardStyle = isLightBg
    ? "border-[#26110E]/20 bg-[#26110E]/[0.07]"
    : "border-[#F7EFE2]/20 bg-[#1B0B09]/35";

  return (
    <section
      ref={sectionRef}
      id="ingredients"
      aria-label={`${BRAND_NAME} ingredients`}
      className={`relative flex min-h-screen w-full items-center px-4 py-12 sm:px-8 lg:px-12 ${textColor}`}
    >
      {/* Background matched to active flavour colour (below fixed 3D can z-20) */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: flavour.bgColor }}
        className="absolute inset-0 z-10 border-t border-current/15"
      />

      {/* Right-aligned grid on desktop; below the centered mobile can on <768px */}
      <div className="relative z-30 grid w-full grid-cols-1 md:grid-cols-12 md:gap-8">
        <div className="pt-[50vh] md:pt-0 md:col-span-6 md:col-start-7">
          <p
            data-reveal
            className={`text-xs font-bold uppercase tracking-[0.22em] ${accentText}`}
          >
            {BRAND_NAME} · Ingredients
          </p>

          <h2
            data-reveal
            className="mt-2 font-black uppercase leading-[0.95] tracking-[0.01em] text-[clamp(2rem,5.5vw,4.25rem)]"
          >
            Clean Fuel.
            <span className="block">Real Craft.</span>
          </h2>

          <div className="mt-6 space-y-3 sm:space-y-4">
            {flavour.ingredients.map((item, index) => (
              <div
                key={item.title}
                data-reveal
                className={`rounded-2xl border p-4 sm:p-5 ${cardStyle}`}
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className={`text-xs font-bold uppercase tracking-[0.16em] ${accentText}`}
                  >
                    0{index + 1}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide">
                    {item.title}
                  </h3>
                </div>
                <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
