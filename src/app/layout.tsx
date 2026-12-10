import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { MotionConfig } from "motion/react";
import { Background3D } from "@/components/Background3D";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Lost & Found Detective | Intelligent Campus Recovery",
  description:
    "An intelligent campus Lost & Found platform that connects misplaced belongings with their rightful owners through AI-powered image intelligence and autonomous investigation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="relative bg-[#E5E8CE] font-sans text-[#789575] antialiased selection:bg-[#789575] selection:text-[#E5E8CE]">
        <MotionConfig reducedMotion="user">
          <Background3D />
          <div className="relative z-10 min-h-screen">{children}</div>
        </MotionConfig>
      </body>
    </html>
  );
}
