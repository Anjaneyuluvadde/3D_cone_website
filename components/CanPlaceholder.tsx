interface CanPlaceholderProps {
  /** Active flavour name shown inside the placeholder box */
  flavourName: string;
  /** Uses dark espresso ink when the active flavour has a bright background */
  isLightBg?: boolean;
}

/**
 * Rounded rectangle placeholder reserving space for the Three.js 3D can canvas.
 * Uses min-h-0 and flex-1/h-full so it scales within 100svh without causing scroll.
 */
export function CanPlaceholder({
  flavourName,
  isLightBg = false,
}: CanPlaceholderProps) {
  return (
    <div
      aria-label="3D can stage placeholder"
      className={`flex h-full min-h-[140px] w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed p-4 text-center ${
        isLightBg
          ? "border-[#26110E]/30 bg-[#26110E]/[0.06]"
          : "border-[#F7EFE2]/25 bg-[#F7EFE2]/[0.05]"
      }`}
    >
      <span
        className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] ${
          isLightBg ? "text-[#26110E]/70" : "text-[#F7EFE2]/60"
        }`}
      >
        3D Can Stage
      </span>
      <span
        className={`mt-1 text-xs sm:text-sm font-medium ${
          isLightBg ? "text-[#26110E]/55" : "text-[#F7EFE2]/45"
        }`}
      >
        {flavourName}
      </span>
    </div>
  );
}
