import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { SITE_URL, FULL_NAME } from "@/data/profile";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  weight: ["500", "600"],
  subsets: ["latin"],
  display: "swap",
});

const geist = Geist({
  variable: "--font-geist",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${FULL_NAME} — Native macOS tools & computational systems`,
    template: `%s · ${FULL_NAME}`,
  },
  description:
    "Henrique Rodrigues studies CS and Biology at Northeastern and builds open-source native macOS apps.",
  openGraph: {
    type: "website",
    title: FULL_NAME,
    description: "CS and Biology at Northeastern. Open-source native macOS apps.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: FULL_NAME,
    description: "CS and Biology at Northeastern. Open-source native macOS apps.",
  },
};

export const viewport: Viewport = {
  themeColor: "#06070B",
  colorScheme: "dark",
};

// Runs before first paint: only mark the intro as playing when it really will,
// so the hero is never hidden without JavaScript or under reduced motion.
// Drop a single-colour public/logo.svg in to show a mark next to the name.
const HAS_LOGO = existsSync(join(process.cwd(), "public", "logo.svg"));

const introScript = `(function(){try{var p=location.pathname;if(p!=="/"&&p!=="")return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(sessionStorage.getItem("intro_seen")==="1")return;document.documentElement.setAttribute("data-intro","play");}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only rounded-control bg-text-primary px-4 py-2 text-[14px] text-void focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <Navbar hasLogo={HAS_LOGO} />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
