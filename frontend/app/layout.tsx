import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { StoreProvider } from "@/components/store";
import { Header } from "@/components/header";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const body = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = { title: "Nexora", description: "Electronics, clothing, footwear and home goods" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
      <body>
        <StoreProvider>
          <Suspense fallback={<div className="h-15 bg-brand" />}><Header /></Suspense>
          <main className="mx-auto min-h-[70vh] max-w-7xl px-2 py-3 sm:px-3">{children}</main>
          <footer className="mt-10 bg-ink text-sm text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-6 px-4 py-10">
              <div>
                <p className="font-display text-xl font-extrabold">Nexora</p>
                <p className="mt-1 text-white/70">Electronics, clothing, footwear and home goods.</p>
              </div>
              <nav aria-label="Footer" className="flex gap-6">
                <Link href="/" className="hover:underline">Shop</Link>
                <Link href="/cart" className="hover:underline">Cart</Link>
                <Link href="/orders" className="hover:underline">My orders</Link>
              </nav>
            </div>
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
