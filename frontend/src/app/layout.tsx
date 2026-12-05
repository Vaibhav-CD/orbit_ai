import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { JargonProvider } from "@/components/JargonContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ORBIT — Personal AI Intelligence & Learning Platform",
  description: "Stay informed. Understand deeply. Think ahead.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full bg-[#09090b] text-zinc-100">
        <JargonProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </JargonProvider>
      </body>
    </html>
  );
}
