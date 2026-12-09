import Image from "next/image";
import type { Flavour } from "@/data/flavours";

interface FlavourThumbnailsProps {
  /** All flavours to display in the bottom selector */
  flavours: Flavour[];
  /** Index of the currently active flavour so its thumbnail is outlined */
  activeFlavourIndex: number;
  /** Callback invoked with the clicked flavour index */
  onSelectFlavour: (index: number) => void;
  /** Uses dark espresso outline when the active flavour has a bright background */
  isLightBg?: boolean;
}

/**
 * Centred bottom row displaying thumbnails for all three flavours.
 * Clicking a thumbnail notifies the parent to update activeFlavourIndex.
 */
export function FlavourThumbnails({
  flavours,
  activeFlavourIndex,
  onSelectFlavour,
  isLightBg = false,
}: FlavourThumbnailsProps) {
  const activeOutline = isLightBg
    ? "outline-2 outline-offset-2 outline-[#26110E] opacity-100"
    : "outline-2 outline-offset-2 outline-[#F7EFE2] opacity-100";

  const inactiveBorder = isLightBg
    ? "border border-[#26110E]/30 opacity-65"
    : "border border-[#F7EFE2]/25 opacity-65";

  return (
    <div
      aria-label="Flavour selector"
      className="pointer-events-auto relative z-40 flex shrink-0 items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-3"
    >
      {flavours.map((flavour, index) => {
        const isActive = index === activeFlavourIndex;

        return (
          <button
            key={flavour.id}
            type="button"
            onClick={() => onSelectFlavour(index)}
            aria-label={flavour.name}
            aria-pressed={isActive}
            title={flavour.name}
            className={`pointer-events-auto group relative h-10 w-16 sm:h-12 sm:w-20 cursor-pointer overflow-hidden rounded-xl bg-[#26110E] ${
              isActive ? activeOutline : inactiveBorder
            }`}
          >
            <Image
              src={flavour.labelImage}
              alt={flavour.name}
              width={80}
              height={48}
              sizes="80px"
              className="h-full w-full object-cover"
            />
          </button>
        );
      })}
    </div>
  );
}
