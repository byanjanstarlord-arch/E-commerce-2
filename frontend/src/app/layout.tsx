import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Overlays } from "@/components/layout/overlays";
import { Motion } from "@/components/animations/motion";
import "./globals.css";

const serif = localFont({
  src: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  variable: "--font-editorial",
  display: "swap",
});
const sans = localFont({
  src: "../../node_modules/@fontsource/manrope/files/manrope-latin-400-normal.woff2",
  variable: "--font-body",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000"),
  title: {
    default: "OBJECTORY STUDIO | Objects for intentional living",
    template: "%s | OBJECTORY STUDIO",
  },
  description:
    "Discover thoughtfully designed workspace essentials. Explore our demonstration collection and make an object yours in the customization studio.",
  openGraph: {
    title: "OBJECTORY STUDIO",
    description: "Discover objects. Make them yours.",
    images: ["/images/organizer.webp"],
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Providers>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Overlays />
          <Motion />
        </Providers>
      </body>
    </html>
  );
}
