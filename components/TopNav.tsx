import { BRAND_NAME } from "@/data/flavours";

interface TopNavProps {
  /** Uses dark espresso ink when the active flavour has a bright background */
  isLightBg?: boolean;
}

/**
 * Top navigation bar for the product showcase.
 * Uses a 3-column grid so the brand logo stays strictly centred on all screen sizes.
 */
export function TopNav({ isLightBg = false }: TopNavProps) {
  const linkColor = isLightBg
    ? "text-[#26110E]/80 hover:text-[#26110E]"
    : "text-[#F7EFE2]/85 hover:text-[#F7EFE2]";
  const brandColor = isLightBg ? "text-[#26110E]" : "text-[#F7EFE2]";

  return (
    <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2">
      {/* Left navigation links */}
      <nav
        aria-label="Primary left navigation"
        className="flex items-center gap-2.5 sm:gap-6 justify-self-start"
      >
        <a
          href="#shop"
          className={`whitespace-nowrap text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] ${linkColor}`}
        >
          Shop
        </a>
        <a
          href="#for-teams"
          className={`whitespace-nowrap text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] ${linkColor}`}
        >
          For Teams
        </a>
      </nav>

      {/* Centred brand wordmark */}
      <a
        href="#"
        className={`justify-self-center text-base sm:text-xl font-black uppercase tracking-[0.22em] ${brandColor}`}
      >
        {BRAND_NAME}
      </a>

      {/* Right account and cart links */}
      <nav
        aria-label="Primary right navigation"
        className="flex items-center gap-2.5 sm:gap-6 justify-self-end"
      >
        <a
          href="#account"
          className={`whitespace-nowrap text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] ${linkColor}`}
        >
          Account
        </a>
        <a
          href="#cart"
          className={`whitespace-nowrap text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] ${brandColor}`}
        >
          Cart (0)
        </a>
      </nav>
    </header>
  );
}
