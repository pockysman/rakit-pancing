import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rakit Pancing — Game Tutorial Rangkaian Memancing",
  description:
    "Game edukasi interaktif berbahasa Indonesia untuk pemancing pemula: pelajari fungsi alat, rakit 8 jenis rangkaian pancing, uji di simulasi air, dan kuasai Tantangan Spot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable} suppressHydrationWarning>
      <body className="font-[family-name:var(--font-plus-jakarta)] antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
