"use client";
import Link from "next/link";
import { money, Product } from "@/lib/api";
import { ProductImage } from "./product-image";
import { useStore } from "./store";

export function ProductCard({ product: p }: { product: Product }) {
  const { cart, add } = useStore();
  const full = (cart.find((l) => l.id === p.id)?.quantity ?? 0) >= p.stock;
  return (
    <li className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-shadow hover:shadow-xl hover:shadow-brand/10">
      <Link href={`/products/${p.slug}`} className="relative block overflow-hidden">
        <div className="transition-transform duration-300 group-hover:scale-105"><ProductImage product={p} /></div>
        {p.stock <= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-danger">
            {p.stock === 0 ? "Sold out" : `Only ${p.stock} left`}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-muted">{p.category}</p>
        <h3 className="font-bold leading-snug"><Link href={`/products/${p.slug}`} className="hover:underline">{p.name}</Link></h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <span className="text-lg font-bold">{money(p.price)}</span>
          <button className="btn !min-h-9 !px-4" disabled={full} onClick={() => add(p)} aria-label={`Add ${p.name} to cart`}>Add</button>
        </div>
      </div>
    </li>
  );
}

export function CardSkeletons() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => <li key={i} aria-hidden className="aspect-[3/4] animate-pulse rounded-3xl bg-line/60" />)}
    </>
  );
}
