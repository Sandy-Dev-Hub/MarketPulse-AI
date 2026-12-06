import type { Metadata } from "next";
import { Geist, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { TopNav } from "@/components/motion/TopNav";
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
        <TopNav />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 px-4 py-4 text-center text-xs text-[var(--text-muted)]">
          <span>Educational use only. Not investment advice.</span>
          <span className="mx-2 text-white/20">·</span>
          <span>Replay session · 2026-12-04 · Sample data</span>
        </footer>
      </body>
    </html>
  );
}
