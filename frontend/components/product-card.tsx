"use client";
import Link from "next/link";
import { money, Product } from "@/lib/api";
import { ProductImage } from "./product-image";
import { useStore } from "./store";

export function ProductCard({ product: p, className = "" }: { product: Product; className?: string }) {
  const { cart, add } = useStore();
  const full = (cart.find((l) => l.id === p.id)?.quantity ?? 0) >= p.stock;
  return (
    <li className={`group flex flex-col border-b border-r border-line bg-white p-3 transition-shadow hover:relative hover:z-10 hover:shadow-xl ${className}`}>
      <Link href={`/products/${p.slug}`} className="block overflow-hidden rounded-md">
        <div className="transition-transform duration-300 group-hover:scale-105"><ProductImage product={p} /></div>
      </Link>
      <h3 className="mt-3 truncate font-sans text-sm font-semibold tracking-normal">
        <Link href={`/products/${p.slug}`} className="group-hover:text-brand">{p.name}</Link>
      </h3>
      <p className="text-xs text-muted">{p.category}</p>
      <p className="mt-1 text-lg font-bold">{money(p.price)}</p>
      <p className={`text-xs font-semibold ${p.stock > 5 ? "text-ok" : "text-danger"}`}>
        {p.stock === 0 ? "Sold out" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock"}
      </p>
      <button className="btn-light mt-3 !border-brand text-brand" disabled={full} onClick={() => add(p)} aria-label={`Add ${p.name} to cart`}>Add to cart</button>
    </li>
  );
}

export function CardSkeletons() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => <li key={i} aria-hidden className="aspect-[3/5] animate-pulse bg-white" />)}
    </>
  );
}
