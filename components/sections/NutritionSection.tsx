"use client";

import { useRef } from "react";
import { BRAND_NAME, type Flavour } from "@/data/flavours";
import { useSectionReveal } from "@/hooks/useSectionReveal";

interface NutritionSectionProps {
  /** Active flavour driving background colour, contrast, and nutrition numbers */
  flavour: Flavour;
}

/**
 * Nutrition section positioned on the left (keeping the right clear for the
 * 3D can showing its Nutrition Facts back label at x = +2.2, rotationY = 3.14).
 */
export function NutritionSection({ flavour }: NutritionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  const isLightBg = flavour.id === "golden-vanilla";
  const textColor = isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]";
  const mutedText = isLightBg ? "text-[#26110E]/80" : "text-[#F7EFE2]/80";
  const accentText = isLightBg ? "text-[#52200D]" : "text-[#FDE2B0]";
  const cardStyle = isLightBg
    ? "border-[#26110E]/20 bg-[#26110E]/[0.07]"
    : "border-[#F7EFE2]/20 bg-[#1B0B09]/35";

  const metrics = [
    { label: "Calories", value: flavour.nutrition.calories },
    { label: "Caffeine", value: flavour.nutrition.caffeine },
    { label: "Sugar", value: flavour.nutrition.sugar },
    { label: "Protein", value: flavour.nutrition.protein },
  ];

  return (
    <section
      ref={sectionRef}
      id="nutrition"
      aria-label={`${BRAND_NAME} nutrition facts`}
      className={`relative flex min-h-screen w-full items-center px-4 py-12 sm:px-8 lg:px-12 ${textColor}`}
    >
      {/* Background matched to active flavour colour (below fixed 3D can z-20) */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: flavour.bgColor }}
        className="absolute inset-0 z-10 border-t border-current/15"
      />

      {/* Left-aligned grid on desktop; below the centered mobile can on <768px */}
      <div className="relative z-30 grid w-full grid-cols-1 md:grid-cols-12 md:gap-8">
        <div className="pt-[50vh] md:pt-0 md:col-span-6 md:col-start-1">
          <p
            data-reveal
            className={`text-xs font-bold uppercase tracking-[0.22em] ${accentText}`}
          >
            {BRAND_NAME} · Nutrition · 12 fl oz (355 mL)
          </p>

          <h2
            data-reveal
            className="mt-2 font-black uppercase leading-[0.95] tracking-[0.01em] text-[clamp(2rem,5.5vw,4.25rem)]"
          >
            Numbers That
            <span className="block">Perform.</span>
          </h2>

          {/* Clean 2x2 grid of 4 nutrition numbers */}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                data-reveal
                className={`rounded-2xl border p-4 sm:p-6 ${cardStyle}`}
              >
                <dd className="font-black tabular-nums leading-none text-[clamp(2rem,5vw,3.5rem)]">
                  {metric.value}
                </dd>
                <dt
                  className={`mt-2 text-xs font-bold uppercase tracking-[0.18em] ${mutedText}`}
                >
                  {metric.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
