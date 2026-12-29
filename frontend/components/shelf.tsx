"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, ProductPage } from "@/lib/api";
import { ProductCard } from "./product-card";

/** One horizontally scrolling row of products. Stays hidden if there is nothing to show. */
export function Shelf({ title, query, href }: { title: string; query: Record<string, string>; href: string }) {
  const [data, setData] = useState<ProductPage | null>(null);
  const row = useRef<HTMLUListElement>(null);
  const key = new URLSearchParams(query).toString();

  useEffect(() => { api<ProductPage>(`/products?${key}`).then(setData).catch(() => {}); }, [key]);

  if (!data?.items.length) return null;
  const scroll = (way: number) => row.current?.scrollBy({ left: way * row.current.clientWidth * 0.8 });
  const arrow = "btn-light !hidden !size-9 !px-0 text-xl sm:!inline-flex";
  return (
    <section className="block-white">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <h2 className="mr-auto text-xl font-extrabold">{title}</h2>
        <button className={arrow} aria-label={`Scroll ${title} back`} onClick={() => scroll(-1)}>‹</button>
        <button className={arrow} aria-label={`Scroll ${title} forward`} onClick={() => scroll(1)}>›</button>
        <Link href={href} className="btn !min-h-9 !px-4">View all</Link>
      </div>
      <ul ref={row} className="flex snap-x overflow-x-auto scroll-smooth">
        {data.items.map((p) => <ProductCard key={p.id} product={p} className="w-44 shrink-0 snap-start sm:w-56" />)}
      </ul>
    </section>
  );
}
