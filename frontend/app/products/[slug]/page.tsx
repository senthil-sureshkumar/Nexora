"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { api, money, Product, ProductPage } from "@/lib/api";
import { ProductImage } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store";

export default function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { cart, add } = useStore();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Product>(`/products/${encodeURIComponent(slug)}`)
      .then((p) => {
        setProduct(p);
        return api<ProductPage>(`/products?${new URLSearchParams({ category: p.category, size: "5" })}`)
          .then((r) => setRelated(r.items.filter((x) => x.id !== p.id).slice(0, 4)));
      })
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <p role="alert" className="text-danger">{error} <Link href="/" className="link">Back to the shop</Link></p>;
  if (!product) return <div className="grid gap-8 md:grid-cols-2"><div className="aspect-square animate-pulse rounded-[2rem] bg-line/60" /></div>;

  const inCart = cart.find((l) => l.id === product.id)?.quantity ?? 0;
  const room = Math.max(Math.min(product.stock, 100) - inCart, 0);
  const amount = Math.min(quantity, Math.max(room, 1));
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:underline">Shop</Link> / {product.category}
      </nav>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-[2rem]"><ProductImage product={product} /></div>
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">{product.name}</h1>
          <p className="mt-3 text-3xl font-bold text-brand">{money(product.price)}</p>
          <p className="mt-4 max-w-prose text-lg text-muted">{product.description}</p>
          <p className={`mt-5 font-semibold ${product.stock > 5 ? "text-ok" : "text-danger"}`}>
            {product.stock > 5 ? "In stock" : product.stock > 0 ? `Only ${product.stock} left` : "Sold out"}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-line bg-white" role="group" aria-label="Quantity">
              <button className="size-11 text-xl disabled:opacity-30" aria-label="Decrease quantity" disabled={amount <= 1} onClick={() => setQuantity(amount - 1)}>−</button>
              <span className="w-8 text-center font-bold">{amount}</span>
              <button className="size-11 text-xl disabled:opacity-30" aria-label="Increase quantity" disabled={amount >= room} onClick={() => setQuantity(amount + 1)}>+</button>
            </div>
            <button className="btn !min-h-12 !px-8" disabled={room === 0} onClick={() => add(product, amount)}>Add to cart</button>
            <button className="btn-light !min-h-12 !px-6" disabled={room === 0 && inCart === 0}
              onClick={() => { if (room > 0 && inCart === 0) add(product, amount); router.push("/checkout"); }}>Buy now</button>
          </div>
          {inCart > 0 && <p className="mt-3 text-sm">{inCart} already in your cart. <Link href="/cart" className="link">View cart</Link></p>}
          <ul className="panel mt-8 space-y-2 text-sm">
            <li>Cash on delivery available</li>
            <li>Cancel from My orders until it ships, if you have not paid yet</li>
          </ul>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 text-2xl font-extrabold">More in {product.category}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">{related.map((p) => <ProductCard key={p.id} product={p} />)}</ul>
        </section>
      )}
    </>
  );
}
