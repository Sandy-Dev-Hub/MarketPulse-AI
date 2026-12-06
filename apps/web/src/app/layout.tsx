import type { Metadata } from "next";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "MarketPulse AI — Beyond Numbers. Into Intelligence.",
  description: "Educational financial intelligence terminal for Indian and US stocks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${interTight.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen antialiased bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="border-b border-amber-500/30 bg-amber-950/30 px-4 py-1.5 text-center text-xs text-amber-200">
          Educational use only. Not investment advice.
        </div>
        <nav className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
            <Link href="/" className="text-sm font-semibold tracking-tight text-white">
              MarketPulse <span className="text-[var(--accent-mint)]">AI</span>
            </Link>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-300">
              <Link href="/" className="transition hover:text-[var(--accent-mint)]">
                Overview
              </Link>
              <Link href="/forecast" className="transition hover:text-[var(--accent-mint)]">
                AI Prediction Lab
              </Link>
              <Link href="/design-system" className="transition hover:text-[var(--accent-mint)]">
                Design System
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
