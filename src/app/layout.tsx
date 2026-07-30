import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AuthModal } from "@/components/auth/auth-modal";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { APP_FULL_NAME, APP_TAGLINE } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_FULL_NAME} — ${APP_TAGLINE}`,
    template: `%s · Campus Care`,
  },
  description:
    "AI nurse triage assistant for KNUST students. Dynamic symptom intake by text, voice or photo; four-tier severity assessment; first-aid guidance; and direct routing to the KNUST Students' Clinic.",
  keywords: [
    "KNUST",
    "student health",
    "AI triage",
    "symptom checker",
    "university clinic",
    "Ghana healthcare",
    "CampusCare AI",
  ],
  authors: [{ name: "CampusCare AI" }],
  openGraph: {
    title: `${APP_FULL_NAME} — ${APP_TAGLINE}`,
    description:
      "AI-powered clinical triage for KNUST students. Know how urgently you need to be seen, in under two minutes.",
    type: "website",
    locale: "en_GH",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#05100C" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH" suppressHydrationWarning>
      <body className={`${inter.variable} ${sora.variable} font-sans`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <SiteHeader />
          <main id="main" className="relative min-h-dvh">
            {children}
          </main>
          <SiteFooter />
          <AuthModal />
        </ThemeProvider>
      </body>
    </html>
  );
}
