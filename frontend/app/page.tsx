"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, money, Product, ProductPage } from "@/lib/api";
import { ProductArt } from "@/components/product-art";
import { CardSkeletons, ProductCard } from "@/components/product-card";

const tileArt: Record<string, string> = { Electronics: "headphone", Clothing: "shirt", Footwear: "shoe", Home: "lamp" };
const heroNames = ["smart-watch", "running-shoes", "wireless-headphones"];

export default function Home() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [hero, setHero] = useState<Product[]>([]);
  const [data, setData] = useState<ProductPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<string[]>("/categories").then(setCategories).catch(() => {});
    // Featured products are optional: any that were renamed or hidden are simply left out.
    Promise.allSettled(heroNames.map((s) => api<Product>(`/products/${s}`)))
      .then((r) => setHero(r.flatMap((x) => (x.status === "fulfilled" ? [x.value] : []))));
  }, []);

  useEffect(() => {
    let stale = false;
    const params = new URLSearchParams({ q, category, sort, page: String(page) });
    api<ProductPage>(`/products?${params}`)
      .then((d) => { if (!stale) { setData(d); setError(""); } })
      .catch((e) => { if (!stale) setError(e.message); });
    return () => { stale = true; };
  }, [q, category, sort, page]);

  return (
    <>
      <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-white sm:px-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.08] sm:text-5xl">Good things for your desk, wardrobe and home</h1>
          <p className="mt-4 max-w-md text-white/75">Pay on delivery, and follow every order from placed to delivered.</p>
          <a href="#products" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-sun px-7 font-bold text-ink hover:brightness-110">Start shopping</a>
        </div>
        {hero.length > 0 && (
          <ul className="grid grid-cols-3 items-center gap-3">
            {hero.map((p, i) => (
              <li key={p.id} className={i === 1 ? "-translate-y-3 sm:-translate-y-5" : "translate-y-3 sm:translate-y-5"}>
                <Link href={`/products/${p.slug}`} className="block overflow-hidden rounded-3xl bg-white text-ink transition-transform hover:-translate-y-1">
                  <ProductArt name={p.name} category={p.category} />
                  <span className="block px-2 py-2 text-center text-sm font-bold">{money(p.price)}<span className="sr-only"> {p.name}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Categories">
        {categories.map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => { setCategory(category === c ? "" : c); setPage(0); }}
            className="flex min-w-0 items-center gap-2 rounded-2xl border-2 border-transparent bg-white p-2 text-left font-display text-sm sm:gap-3 sm:text-base font-bold transition-colors hover:border-line aria-pressed:border-brand">
            <span className="w-11 shrink-0 overflow-hidden rounded-xl sm:w-16"><ProductArt name={tileArt[c] ?? c} category={c} /></span>
            {c}
          </button>
        ))}
      </div>

      <div id="products" className="mb-5 mt-12 flex scroll-mt-24 flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h2 className="text-3xl font-extrabold">{category || "All products"}</h2>
          {data && <p className="text-sm text-muted">{data.total} {data.total === 1 ? "product" : "products"}</p>}
        </div>
        <input type="search" aria-label="Search products" placeholder="Search products" className="input !w-full !rounded-full sm:!w-64"
          value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
        <select aria-label="Sort by" className="input !w-full !rounded-full sm:!w-52" value={sort} onChange={(e) => { setSort(e.target.value); setPage(0); }}>
          <option value="name">Name, A to Z</option>
          <option value="price_asc">Price, low to high</option>
          <option value="price_desc">Price, high to low</option>
          <option value="newest">Newest first</option>
        </select>
      </div>
      {error && <p role="alert" className="text-danger">{error}</p>}
      {data?.total === 0 && (
        <div className="panel text-center">
          <p className="font-bold">No products match your search.</p>
          <button className="link mt-1" onClick={() => { setQ(""); setCategory(""); }}>Show all products</button>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {!data && !error && <CardSkeletons />}
        {data?.items.map((p) => <ProductCard key={p.id} product={p} />)}
      </ul>
      {data && data.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3 text-sm">
          <button className="btn-light" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          Page {page + 1} of {data.totalPages}
          <button className="btn-light" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
