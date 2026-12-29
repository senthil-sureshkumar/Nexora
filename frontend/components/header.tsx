"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ProductArt } from "./product-art";
import { categoryArt } from "./category-art";
import { useStore } from "./store";

export function Header() {
  const { user, cart, signOut, can } = useStore();
  const path = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const active = path === "/" ? params.get("category") ?? "" : null;
  const [categories, setCategories] = useState<string[]>([]);
  const count = cart.reduce((n, l) => n + l.quantity, 0);

  useEffect(() => { api<string[]>("/categories").then(setCategories).catch(() => {}); }, [path]);

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("q")).trim();
    router.push(text ? `/?${new URLSearchParams({ q: text })}` : "/");
  }

  const link = "whitespace-nowrap rounded-md px-3 py-2 font-semibold hover:bg-white/15 aria-[current=page]:bg-white/20";
  const nav = (href: string, label: string) => (
    <Link href={href} aria-current={path === href ? "page" : undefined} className={link}>{label}</Link>
  );

  return (
    <>
      <header className="sticky top-0 z-20 bg-brand text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 text-sm">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
            <svg aria-hidden viewBox="0 0 32 32" className="size-8"><rect width="32" height="32" rx="8" fill="#ffb21a" /><path d="M9 23V9l14 14V9" fill="none" stroke="#17183b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Nexora
          </Link>
          <form role="search" onSubmit={search} className="order-last flex w-full rounded-md bg-white md:order-none md:w-auto md:max-w-2xl md:flex-1">
            <input key={q} type="search" name="q" defaultValue={q} aria-label="Search products" placeholder="Search for products and categories"
              className="min-h-10 min-w-0 flex-1 rounded-l-md px-4 text-ink" />
            <button aria-label="Search" className="grid w-12 place-items-center rounded-r-md text-brand">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            </button>
          </form>
          <div className="ml-auto flex items-center gap-1">
            {user
              ? <Link href="/account" aria-current={path === "/account" ? "page" : undefined} className={link}>{user.name.split(" ")[0]}</Link>
              : <Link href="/login" className="rounded-md bg-white px-5 py-2 font-bold text-brand">Sign in</Link>}
            <Link href="/cart" aria-label={`Cart, ${count} items`} className={`${link} flex items-center gap-2`}>
              <span className="relative">
                <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11h11l2-8H6.2M9 20h.01M17 20h.01" /></svg>
                {count > 0 && <span className="absolute -right-2 -top-2 min-w-5 rounded-full bg-sun px-1 text-center text-xs font-bold text-ink">{count}</span>}
              </span>
              <span className="hidden sm:inline">Cart</span>
            </Link>
          </div>
        </div>
        {user && (
          <div className="border-t border-white/15">
            <nav aria-label="Account" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 py-1 text-sm">
              {nav("/orders", "My orders")}
              {nav("/account", "My account")}
              {can("ORDERS_MANAGE") && nav("/dashboard", "Dashboard")}
              <button className={`${link} ml-auto`} onClick={() => { signOut(); router.push("/"); }}>Sign out</button>
            </nav>
          </div>
        )}
      </header>
      {categories.length > 0 && (path === "/" || path.startsWith("/products/")) && (
        <nav aria-label="Categories" className="border-b border-line bg-white">
          <ul className="mx-auto flex max-w-7xl justify-start gap-2 overflow-x-auto px-3 py-2 sm:justify-center sm:gap-10">
            {["", ...categories].map((c) => (
              <li key={c}>
                <Link href={c ? `/?${new URLSearchParams({ category: c })}` : "/"} aria-current={active === c ? "page" : undefined}
                  className="group flex w-20 flex-col items-center gap-1 border-b-2 border-transparent pb-1 text-xs font-semibold aria-[current=page]:border-brand aria-[current=page]:text-brand sm:text-sm">
                  <span className="w-12 overflow-hidden rounded-full transition-transform group-hover:-translate-y-0.5 sm:w-14"><ProductArt name={categoryArt[c] ?? c} category={c} /></span>
                  {c || "For you"}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
