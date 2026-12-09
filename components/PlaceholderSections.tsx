const PLACEHOLDER_SECTIONS = [
  { id: "ingredients", title: "Ingredients", bg: "#1E0F0D" },
  { id: "taste", title: "Taste", bg: "#2B1512" },
  { id: "nutrition", title: "Nutrition", bg: "#1A0D0B" },
  { id: "buy", title: "Buy", bg: "#26110E" },
] as const;

/**
 * Four full-height placeholder sections rendered below the product showcase
 * to test continuous Lenis + ScrollTrigger scrolling underneath the fixed 3D can.
 * Backgrounds sit at z-10 (below CanScene z-20) and titles sit at z-30 (above CanScene).
 */
export function PlaceholderSections() {
  return (
    <>
      {PLACEHOLDER_SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-label={section.title}
          className="relative flex min-h-screen w-full items-center px-4 py-12 sm:px-8 lg:px-12 text-[#F7EFE2]"
        >
          {/* Section background below the fixed 3D can canvas (z-20) */}
          <div
            aria-hidden="true"
            style={{ backgroundColor: section.bg }}
            className="absolute inset-0 z-10 border-t border-[#F7EFE2]/10"
          />

          {/* Section title above the fixed 3D can canvas (z-30) */}
          <h2 className="relative z-30 font-black uppercase tracking-[0.02em] text-[clamp(2.25rem,8vw,5.5rem)]">
            {section.title}
          </h2>
        </section>
      ))}
    </>
  );
}
