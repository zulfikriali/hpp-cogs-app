import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "SENDOK GARPU - Kalkulator HPP",
  description: "Hitung HPP / COGS dan harga jual cake",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <header>
          <nav>
            <span className="brand">🍰 SENDOK GARPU</span>
            <Link href="/">Produk</Link>
            <Link href="/ingredients">Bahan Baku</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
