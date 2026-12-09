import type { Flavour } from "@/data/flavours";

interface SpecRowProps {
  /** Three short product highlight strings from data/flavours.ts */
  specs: Flavour["specs"];
  /** Uses dark espresso ink when the active flavour has a bright background */
  isLightBg?: boolean;
}

/**
 * Three-column specification row anchored at the bottom left of the hero section.
 */
export function SpecRow({ specs, isLightBg = false }: SpecRowProps) {
  return (
    <dl
      className={`grid grid-cols-3 gap-2 sm:gap-5 border-t pt-2.5 sm:pt-4 ${
        isLightBg ? "border-[#26110E]/20" : "border-[#F7EFE2]/20"
      }`}
    >
      {specs.map((spec, index) => (
        <div key={spec} className="min-w-0">
          <dt
            className={`text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] ${
              isLightBg ? "text-[#7A3E12]" : "text-[#F2B048]"
            }`}
          >
            0{index + 1}
          </dt>
          <dd
            className={`mt-0.5 text-[11px] sm:text-sm font-bold uppercase leading-tight tracking-wide ${
              isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]"
            }`}
          >
            {spec}
          </dd>
        </div>
      ))}
    </dl>
  );
}
