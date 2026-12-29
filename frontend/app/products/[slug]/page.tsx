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
  if (!product) return <div className="grid gap-8 md:grid-cols-2"><div className="aspect-square animate-pulse rounded-md bg-line/60" /></div>;

  const inCart = cart.find((l) => l.id === product.id)?.quantity ?? 0;
  const room = Math.max(Math.min(product.stock, 100) - inCart, 0);
  const amount = Math.min(quantity, Math.max(room, 1));
  const buyNow = () => { if (room > 0 && inCart === 0) add(product, amount); router.push("/checkout"); };
  return (
    <>
      <div className="block-white grid items-start gap-6 p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="md:sticky md:top-28">
          <div className="overflow-hidden rounded-md border border-line"><ProductImage product={product} /></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button className="btn !min-h-13 !bg-sun !px-3 !text-base !text-ink hover:brightness-105 disabled:!bg-line disabled:!text-muted" disabled={room === 0} onClick={() => add(product, amount)}>Add to cart</button>
            <button className="btn !min-h-13 !px-3 !text-base" disabled={room === 0 && inCart === 0} onClick={buyNow}>Buy now</button>
          </div>
        </div>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/" className="hover:underline">Home</Link> › <Link href={`/?${new URLSearchParams({ category: product.category })}`} className="hover:underline">{product.category}</Link>
          </nav>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{product.name}</h1>
          <p className="mt-2 text-3xl font-bold">{money(product.price)}</p>
          <p className={`mt-1 font-semibold ${product.stock > 5 ? "text-ok" : "text-danger"}`}>
            {product.stock > 5 ? "In stock" : product.stock > 0 ? `Only ${product.stock} left` : "Sold out"}
          </p>
          <div className="mt-4 flex items-center gap-3 text-sm">
            <span className="font-bold">Quantity</span>
            <div className="flex items-center rounded-md border border-line" role="group" aria-label="Quantity">
              <button className="size-10 text-xl disabled:opacity-30" aria-label="Decrease quantity" disabled={amount <= 1} onClick={() => setQuantity(amount - 1)}>−</button>
              <span className="w-8 text-center font-bold">{amount}</span>
              <button className="size-10 text-xl disabled:opacity-30" aria-label="Increase quantity" disabled={amount >= room} onClick={() => setQuantity(amount + 1)}>+</button>
            </div>
            {inCart > 0 && <span>{inCart} in your cart. <Link href="/cart" className="link">View cart</Link></span>}
          </div>
          <dl className="mt-6 divide-y divide-line rounded-md border border-line text-sm">
            {[["About", product.description], ["Category", product.category], ["Payment", "Cash on delivery available"],
              ["Cancellation", "Cancel from My orders until it ships, if you have not paid yet"]].map(([term, detail]) => (
              <div key={term} className="grid grid-cols-[7rem_1fr] gap-3 p-3"><dt className="text-muted">{term}</dt><dd>{detail}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      {related.length > 0 && (
        <section className="block-white mt-3">
          <h2 className="border-b border-line px-4 py-3 text-xl font-extrabold">Similar products</h2>
          <ul className="grid grid-cols-2 md:grid-cols-4">{related.map((p) => <ProductCard key={p.id} product={p} />)}</ul>
        </section>
      )}
    </>
  );
}
