import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { AuthProvider } from "@/components/AuthContext";
import { JargonProvider } from "@/components/JargonContext";
import { PwaRegister } from "@/components/PwaRegister";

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
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ORBIT",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#05060b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full bg-[#05060b] text-zinc-100">
        <PwaRegister />
        <AuthProvider>
          <JargonProvider>
            <Suspense fallback={<div className="min-h-screen bg-[#05060b]" />}>
              <AppShell>{children}</AppShell>
            </Suspense>
          </JargonProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
