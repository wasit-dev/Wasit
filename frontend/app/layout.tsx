import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Archivo, Inter, JetBrains_Mono, Lora } from "next/font/google";
import "./globals.css";

// Archivo carries the whole type system: its width axis runs from
// condensed to expanded, so the display headings (expanded, heavy) and
// the body copy (normal width) come from one family. JetBrains Mono
// sets every label, the navigation and the terminal output.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  display: "swap",
});

// The landing page's type: Inter for the interface and body, Lora for the
// section titles. (JetBrains Mono stays for code.) The docs still read
// Archivo until they are re-skinned.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap" });

export const metadata: Metadata = {
  title: "Wasit",
  description:
    "Independent protocol-compliance tester for x402 and MPP. Runs the real payment flow and verifies on-chain settlement, not just response shape: x402 on Stellar, Base, Ethereum and Solana testnets, MPP on Stellar.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${jetbrainsMono.variable} ${inter.variable} ${lora.variable}`}>
      <body>
        {children}
        {/* Cookieless page-view counts; see /legal/privacy. */}
        <Analytics />
      </body>
    </html>
  );
}
