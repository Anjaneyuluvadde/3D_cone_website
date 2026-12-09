import Image from "next/image";
import type { Flavour } from "@/data/flavours";

interface BuyCardProps {
  /** Currently active flavour displayed in the buy card */
  flavour: Flavour;
}

/**
 * Compact purchase card shown at the top right on desktop
 * and stacked cleanly on mobile.
 */
export function BuyCard({ flavour }: BuyCardProps) {
  return (
    <aside
      aria-label={`Buy ${flavour.name}`}
      className="flex w-full md:w-auto md:min-w-[300px] lg:min-w-[330px] items-center gap-3 rounded-2xl border border-[#F7EFE2]/20 bg-[#26110E]/60 p-2.5 sm:p-3.5"
    >
      {/* Label thumbnail preview */}
      <div className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl border border-[#F7EFE2]/20 bg-[#1B0B09]">
        <Image
          src={flavour.labelImage}
          alt={`${flavour.name} label`}
          width={56}
          height={56}
          sizes="56px"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Flavour name, pack size, and price */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs sm:text-sm font-bold uppercase tracking-wide text-[#F7EFE2]">
          {flavour.name}
        </p>
        <p className="truncate text-[10px] sm:text-xs text-[#F7EFE2]/70">
          {flavour.packSize}
        </p>
        <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-[#F2B048]">
          {flavour.price}
        </p>
      </div>

      {/* Static Buy Now action button */}
      <button
        type="button"
        className="shrink-0 cursor-pointer rounded-xl bg-[#F7EFE2] px-3 py-2 sm:px-4 sm:py-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#26110E]"
      >
        Buy Now
      </button>
    </aside>
  );
}
