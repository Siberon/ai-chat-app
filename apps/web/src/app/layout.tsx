import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"]
});

export const metadata: Metadata = {
  title: "AI Chat App",
  description: "Production-ready AI chat application with streaming responses."
};

interface RootLayoutProps {
  children: ReactNode;
}

const pageBackgroundClass =
  "bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.08),transparent_30%),linear-gradient(180deg,#fafaf9_0%,#f5f5f4_100%)] dark:bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.12),transparent_35%),linear-gradient(180deg,#0a0a0a_0%,#171717_100%)]";

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} text-neutral-900 antialiased dark:text-neutral-100 ${pageBackgroundClass}`}>
        {children}
      </body>
    </html>
  );
}
