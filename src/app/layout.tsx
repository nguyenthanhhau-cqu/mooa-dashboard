import type { Metadata } from "next";
import { Inter, Fraunces, Modak } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

const modak = Modak({
  variable: "--font-modak",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "mooa.petelier — Atelier",
  description:
    "Internal management platform for orders, inventory, customers and analytics at mooa.petelier.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // `suppressHydrationWarning` on <html> only — browser extensions
  // (Dark Reader, Grammarly, MetaMask, …) routinely add classes /
  // attributes to <html> before React hydrates, which surfaces as a
  // harmless but noisy mismatch. Font variable classes live on <body>
  // so the <html> className stays empty & stable across SSR / CSR.
  const fontVars = `${inter.variable} ${fraunces.variable} ${modak.variable}`;
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className={`${fontVars} min-h-full`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
