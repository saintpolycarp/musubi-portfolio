import type { Metadata } from "next";
import { Comic_Neue, Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

// reserva para a Comic Sans em celulares (que não têm a fonte instalada);
// sem preload: só é baixada se o navegador realmente precisar dela
const comicNeue = Comic_Neue({
  variable: "--font-comic-neue",
  weight: "700",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "Musubi — Portfolio",
  description: "Design and development. Musubi's projects in a 3D carousel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${instrumentSerif.variable} ${comicNeue.variable} h-full antialiased`}>
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
