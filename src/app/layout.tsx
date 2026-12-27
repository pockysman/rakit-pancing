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
  title: "Rakit Pancing — Sekolah Simpul Memancing",
  description:
    "Game interaktif berbahasa Indonesia khusus belajar mengikat 4 simpul pancing wajib dari nol. Setiap langkah dijelaskan jelas: ini apa, buat apa, dan kalau salah apa akibatnya.",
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
