"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api, ProductPage } from "@/lib/api";
import { Banners } from "@/components/banners";
import { Shelf } from "@/components/shelf";
import { CardSkeletons, ProductCard } from "@/components/product-card";

const sorts = [["name", "Name"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["newest", "Newest first"]];

export default function Home() {
  return <Suspense><Shop /></Suspense>;
}

/** The address holds the search, category, sort and page, so links and the back button work. */
function Shop() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "name";
  const page = Math.max(Number(params.get("page")) || 0, 0);
  const listing = Boolean(q || category || params.has("sort") || page > 0);
  const [categories, setCategories] = useState<string[]>([]);
  const [data, setData] = useState<ProductPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { api<string[]>("/categories").then(setCategories).catch(() => {}); }, []);

  useEffect(() => {
    let stale = false;
    setData(null);
    const query = new URLSearchParams({ q, category, sort, page: String(page) });
    api<ProductPage>(`/products?${query}`)
      .then((d) => { if (!stale) { setData(d); setError(""); } })
      .catch((e) => { if (!stale) setError(e.message); });
    return () => { stale = true; };
  }, [q, category, sort, page]);

  function show(change: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [name, value] of Object.entries(change)) value ? next.set(name, value) : next.delete(name);
    router.push(`/?${next}`, { scroll: false });
  }

  const title = q ? `Results for “${q}”` : category || "All products";
  const grid = (
    <>
      {error && <p role="alert" className="p-4 text-danger">{error}</p>}
      {data?.total === 0 && (
        <div className="p-10 text-center">
          <p className="font-bold">No products match your search.</p>
          <button className="link mt-1" onClick={() => router.push("/")}>Show all products</button>
        </div>
      )}
      <ul className={`grid grid-cols-2 md:grid-cols-3 ${listing ? "xl:grid-cols-4" : "lg:grid-cols-4 xl:grid-cols-5"}`}>
        {!data && !error && <CardSkeletons />}
        {data?.items.map((p) => <ProductCard key={p.id} product={p} />)}
      </ul>
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 border-t border-line p-4 text-sm">
          <button className="btn-light" disabled={page === 0} onClick={() => show({ page: String(page - 1) })}>Previous</button>
          Page {page + 1} of {data.totalPages}
          <button className="btn-light" disabled={page + 1 >= data.totalPages} onClick={() => show({ page: String(page + 1) })}>Next</button>
        </div>
      )}
    </>
  );

  if (!listing) return (
    <div className="space-y-3">
      <h1 className="sr-only">Nexora store</h1>
      <Banners />
      <Shelf title="Newest arrivals" query={{ sort: "newest", size: "10" }} href="/?sort=newest" />
      <Shelf title="Electronics" query={{ category: "Electronics", size: "10" }} href="/?category=Electronics" />
      <Shelf title="Lowest prices" query={{ sort: "price_asc", size: "10" }} href="/?sort=price_asc" />
      <section className="block-white">
        <h2 className="border-b border-line px-4 py-3 text-xl font-extrabold">All products</h2>
        {grid}
      </section>
    </div>
  );

  return (
    <div className="grid items-start gap-3 md:grid-cols-[15rem_1fr]">
      <aside className="block-white p-4 text-sm md:sticky md:top-28">
        <h2 className="border-b border-line pb-3 text-lg font-extrabold">Filters</h2>
        <fieldset className="mt-3">
          <legend className="mb-1 font-bold">Category</legend>
          <div className="flex flex-wrap gap-x-5 md:block">
            {["", ...categories].map((c) => (
              <label key={c} className="flex min-h-9 items-center gap-2">
                <input type="radio" name="category" className="accent-brand" checked={category === c} onChange={() => show({ category: c })} />
                {c || "All categories"}
              </label>
            ))}
          </div>
        </fieldset>
        <button className="link mt-2" onClick={() => router.push("/")}>Clear filters</button>
      </aside>
      <section className="block-white min-w-0">
        <div className="border-b border-line px-4 pt-3">
          <h1 className="text-xl font-extrabold">{title}</h1>
          {data && <p className="text-sm text-muted">{data.total} {data.total === 1 ? "product" : "products"}</p>}
          <div role="group" aria-label="Sort by" className="mt-2 flex gap-5 overflow-x-auto text-sm">
            {sorts.map(([value, label]) => (
              <button key={value} aria-pressed={sort === value} onClick={() => show({ sort: value })}
                className="whitespace-nowrap border-b-2 border-transparent pb-2 aria-pressed:border-brand aria-pressed:font-bold aria-pressed:text-brand">{label}</button>
            ))}
          </div>
        </div>
        {grid}
      </section>
    </div>
  );
}
