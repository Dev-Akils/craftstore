import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Craft Store - Handmade with love",
  description: "Handmade crafts, made to be cherished.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Navbar />
        <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">{children}</main>
        <footer className="mt-16 border-t border-ink/10 py-8 text-center text-sm text-ink/60">
          Every piece is made by hand. © {new Date().getFullYear()} Craft Store
        </footer>
      </body>
    </html>
  );
}
