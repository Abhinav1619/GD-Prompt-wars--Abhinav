import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NomadIQ — AI Travel Planning Engine",
    template: "%s | NomadIQ",
  },
  description:
    "Plan your perfect trip with NomadIQ — an AI-powered travel engine that dynamically generates, optimizes, and adapts your itinerary in real time.",
  keywords: ["travel planning", "AI travel", "itinerary generator", "trip planner", "Google Maps"],
  authors: [{ name: "NomadIQ" }],
  openGraph: {
    title: "NomadIQ — AI Travel Planning Engine",
    description: "Plan smarter. Travel better. Powered by Google AI.",
    type: "website",
    locale: "en_US",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0a1a" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        {/* Skip navigation link for accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
