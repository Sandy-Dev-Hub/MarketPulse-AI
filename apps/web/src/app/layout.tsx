import type { Metadata } from "next";
import { Geist, Inter_Tight, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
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
    <html
      lang="en"
      className={`dark ${interTight.variable} ${geistSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <nav className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
            <Link href="/" className="text-sm font-normal tracking-tight text-white">
              MarketPulse <span className="text-[var(--accent-mint)]">AI</span>
            </Link>
            <div className="flex items-center gap-4 text-xs font-medium text-[var(--text-muted)]">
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
        <div className="flex-1">{children}</div>
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 px-4 py-3 text-center text-xs text-[var(--text-muted)]">
          Educational use only. Not investment advice.
        </footer>
      </body>
    </html>
  );
}
