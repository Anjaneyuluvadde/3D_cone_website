import type { Metadata } from "next";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

/**
 * Load Inter Tight (variable weights 100-900) via next/font/local.
 * Bundling from @fontsource-variable/inter-tight avoids Google Fonts network
 * timeouts during Turbopack builds while delivering the exact Inter Tight font.
 */
const interTight = localFont({
  src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VADDE — Performance Cold Brew",
  description: "VADDE ready-to-drink performance cold brew coffee.",
};

/**
 * Root layout applying the Inter Tight font and locking horizontal overflow.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={interTight.variable}>
      <body className="font-sans antialiased overflow-x-hidden bg-[#F4EDE2] text-[#26110E]">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
