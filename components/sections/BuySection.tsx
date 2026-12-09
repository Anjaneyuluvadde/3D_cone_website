"use client";

import { useRef, useState } from "react";
import { BRAND_NAME, type Flavour } from "@/data/flavours";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { FlavourThumbnails } from "@/components/FlavourThumbnails";

interface BuySectionProps {
  /** All flavours for the bottom thumbnail selector */
  flavours: Flavour[];
  /** Index of the active flavour */
  activeFlavourIndex: number;
  /** Callback to switch active flavour from the Buy section */
  onSelectFlavour: (index: number) => void;
}

/**
 * Buy section positioned in the upper half (keeping the bottom center open for
 * the smaller 3D can at x = 0, y = -1.2, scale = 0.8).
 */
export function BuySection({
  flavours,
  activeFlavourIndex,
  onSelectFlavour,
}: BuySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedPackIndex, setSelectedPackIndex] = useState(0);

  useSectionReveal(sectionRef);

  const activeFlavour = flavours[activeFlavourIndex];
  const activePack =
    activeFlavour.packOptions[selectedPackIndex] ?? activeFlavour.packOptions[0];

  const isLightBg = activeFlavour.id === "golden-vanilla";
  const textColor = isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]";
  const mutedText = isLightBg ? "text-[#26110E]/80" : "text-[#F7EFE2]/80";
  const accentText = isLightBg ? "text-[#52200D]" : "text-[#FDE2B0]";
  const cardSurface = isLightBg
    ? "border-[#26110E]/20 bg-[#26110E]/[0.07]"
    : "border-[#F7EFE2]/20 bg-[#1B0B09]/40";
  const activePackClasses = isLightBg
    ? "border-[#26110E] bg-[#26110E] text-[#F7EFE2]"
    : "border-[#F7EFE2] bg-[#F7EFE2] text-[#26110E]";
  const inactivePackClasses = isLightBg
    ? "border-[#26110E]/25 bg-transparent text-[#26110E]"
    : "border-[#F7EFE2]/25 bg-transparent text-[#F7EFE2]";
  const buyBtnClasses = isLightBg
    ? "bg-[#26110E] text-[#F7EFE2]"
    : "bg-[#F7EFE2] text-[#26110E]";

  return (
    <section
      ref={sectionRef}
      id="buy"
      aria-label={`Buy ${BRAND_NAME}`}
      className={`relative flex min-h-screen w-full flex-col items-center justify-start px-4 pt-6 pb-[46vh] sm:px-8 sm:pt-8 sm:pb-[48vh] lg:px-12 ${textColor}`}
    >
      {/* Background matched to active flavour colour (below fixed 3D can z-20) */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: activeFlavour.bgColor }}
        className="absolute inset-0 z-10 border-t border-current/15"
      />

      {/* Buy controls kept compact in the upper half so >= 24px gap remains above the bottom-centre can */}
      <div className="relative z-30 flex w-full max-w-xl flex-col items-center text-center">
        <p
          data-reveal
          className={`text-xs font-bold uppercase tracking-[0.22em] ${accentText}`}
        >
          {BRAND_NAME} · Ready To Drink
        </p>

        <h2
          data-reveal
          className="mt-1.5 font-black uppercase leading-[0.95] tracking-[0.01em] text-[clamp(1.75rem,4.5vw,3rem)]"
        >
          {activeFlavour.name}
        </h2>

        {/* Pack size options */}
        <div
          data-reveal
          role="radiogroup"
          aria-label="Pack size options"
          className="mt-4 grid w-full grid-cols-3 gap-2.5 sm:gap-3"
        >
          {activeFlavour.packOptions.map((pack, index) => {
            const isSelected = index === selectedPackIndex;
            return (
              <button
                key={pack.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedPackIndex(index)}
                className={`cursor-pointer rounded-2xl border p-2.5 sm:p-3 text-left ${
                  isSelected ? activePackClasses : inactivePackClasses
                }`}
              >
                <span className="block text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                  {pack.label}
                </span>
                <span
                  className={`mt-0.5 block text-[10px] sm:text-xs ${
                    isSelected ? "opacity-80" : mutedText
                  }`}
                >
                  {pack.sublabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Price + Buy Now action bar */}
        <div
          data-reveal
          className={`mt-3 flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3 sm:px-5 ${cardSurface}`}
        >
          <div className="text-left">
            <p className={`text-[11px] sm:text-xs uppercase tracking-wider ${mutedText}`}>
              {activePack.sublabel}
            </p>
            <p className="text-xl sm:text-2xl font-black tabular-nums">
              {activePack.price}
            </p>
          </div>

          <button
            type="button"
            className={`cursor-pointer rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider ${buyBtnClasses}`}
          >
            Buy Now
          </button>
        </div>

        {/* Three flavour thumbnails */}
        <div data-reveal className="mt-3">
          <FlavourThumbnails
            flavours={flavours}
            activeFlavourIndex={activeFlavourIndex}
            onSelectFlavour={onSelectFlavour}
            isLightBg={isLightBg}
          />
        </div>
      </div>
    </section>
  );
}
