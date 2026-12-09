import { BRAND_NAME } from "@/data/flavours";

/**
 * Initial hero layer sitting on a light beige background (z-0) with dark UI copy (z-30)
 * so the fixed 3D can canvas (z-20) peeks cleanly above the background and behind UI text.
 */
export function HeroOverlay() {
  const heroLines = [`GET ${BRAND_NAME}.`, `STAY ${BRAND_NAME}.`];

  return (
    <div
      data-hero-layer
      aria-label="Hero introduction"
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 pt-6 pb-8 sm:px-8 sm:pt-10 lg:px-12 text-[#26110E]"
    >
      {/* Light beige Hero background (below the z-20 fixed 3D can) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-[#F4EDE2]"
      />

      {/* Minimal top brand eyebrow */}
      <p
        data-hero-cue
        className="relative z-30 text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#26110E]/70"
      >
        Performance Cold Brew
      </p>

      {/* Huge two-line dark headline with per-line overflow masks */}
      <div className="relative z-30 my-auto pb-20 sm:pb-28 text-center">
        <h2 className="font-black uppercase leading-[0.94] tracking-[-0.02em] text-[clamp(2.25rem,10vw,7.25rem)]">
          {heroLines.map((line) => (
            <span key={line} className="block overflow-hidden py-[0.03em]">
              <span data-hero-line className="block will-change-transform">
                {line}
              </span>
            </span>
          ))}
        </h2>
        <p
          data-hero-cue
          className="mt-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#26110E]/60"
        >
          Scroll to explore
        </p>
      </div>

      {/* Spacer keeping headline balanced above the bottom-peeking 3D can */}
      <div className="relative z-30 h-16 sm:h-20" />
    </div>
  );
}
