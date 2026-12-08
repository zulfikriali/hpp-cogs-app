import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import { isLoggedIn } from "@/lib/session";
import { logout } from "./login/actions";
import ThemeToggle from "./ThemeToggle";

export const metadata: Metadata = {
  title: "SENDOK GARPU - Kalkulator HPP",
  description: "Hitung HPP / COGS dan harga jual cake",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const authed = await isLoggedIn();
  return (
    <html lang="id" suppressHydrationWarning>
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
              <Link href="/">Produk</Link>
              <Link href="/ingredients">Bahan Baku</Link>
              <Link href="/kalkulator">Kalkulator Biaya</Link>
              <ThemeToggle />
              <form action={logout} className="inline"><button className="ghost">Keluar</button></form>
            </nav>
          </header>
        )}
        {!authed && <ThemeToggle floating />}
        <main>{children}</main>
      </body>
    </html>
  );
}
