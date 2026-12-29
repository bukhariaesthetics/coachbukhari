import type { Metadata, Viewport } from "next";
import { Archivo, Bebas_Neue } from "next/font/google";
import type { ReactNode } from "react";
import { isLive } from "@/lib/db";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font" });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--display" });

export const metadata: Metadata = {
  title: { default: "Coach Bukhari | Online fitness coaching in Pakistan", template: "%s | Coach Bukhari" },
  description: "One-on-one online fitness coaching for men and women in Pakistan. Watch the video and book a free call.",
  robots: isLive() ? undefined : { index: false },
};
export const viewport: Viewport = { themeColor: "#0e0e0e" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${archivo.variable} ${bebas.variable}`}><body>{children}</body></html>;
}
