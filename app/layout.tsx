import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pacifico } from "next/font/google";
import "./globals.css";
import { isLoggedIn } from "@/lib/session";
import { logout } from "./login/actions";
import ThemeToggle from "./ThemeToggle";

const brandFont = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-brand", display: "swap" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#c2410c" };

export const metadata: Metadata = {
  title: "SENDOK GARPU - Kalkulator HPP",
  description: "Hitung HPP / COGS dan harga jual cake",
  appleWebApp: { capable: true, title: "Sendok Garpu", statusBarStyle: "default" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const authed = await isLoggedIn();
  return (
    <html lang="id" className={brandFont.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body>
        {authed && (
          <header>
            <nav>
              <Link href="/" className="brand">
                <Image src="/logo.png" alt="Logo Sendok Garpu Cake" width={40} height={40} priority />
                <span>SENDOK GARPU</span>
              </Link>
              <div className="navlinks">
                <Link href="/">Produk</Link>
                <Link href="/ingredients">Bahan Baku</Link>
                <Link href="/penjualan">Penjualan</Link>
                <Link href="/kalkulator">Kalkulator Biaya</Link>
                <Link href="/panduan">Panduan Pengguna</Link>
              </div>
              <div className="nav-actions">
                <ThemeToggle />
                <form action={logout} className="inline"><button className="ghost">Keluar</button></form>
              </div>
            </nav>
          </header>
        )}
        {!authed && <ThemeToggle floating />}
        <main>{children}</main>
      </body>
    </html>
  );
}
