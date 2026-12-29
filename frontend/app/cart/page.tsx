"use client";
import Link from "next/link";
import { money } from "@/lib/api";
import { ProductImage } from "@/components/product-image";
import { useStore } from "@/components/store";

export default function Cart() {
  const { cart, setQuantity } = useStore();
  if (cart.length === 0) return (
    <div className="panel mx-auto max-w-md py-12 text-center">
      <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
      <p className="mt-1 text-muted">Add something and it will show up here.</p>
      <Link href="/" className="btn mt-5">Browse products</Link>
    </div>
  );

  const total = cart.reduce((n, l) => n + l.price * l.quantity, 0);
  return (
    <div className="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
      <div>
        <h1 className="title">Cart</h1>
        <ul className="space-y-3">
          {cart.map((l) => (
            <li key={l.id} className="panel flex gap-4 !p-3">
              <Link href={`/products/${l.slug}`} className="w-24 shrink-0 self-start overflow-hidden rounded-xl"><ProductImage product={{ ...l, category: l.category ?? "" }} /></Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3 font-bold"><Link href={`/products/${l.slug}`}>{l.name}</Link><span>{money(l.price * l.quantity)}</span></div>
                <p className="text-sm text-muted">{money(l.price)} each</p>
                <div className="mt-auto flex items-center gap-3 pt-2">
                  <div className="flex items-center rounded-full border border-line">
                    <button className="size-9" aria-label={`Decrease ${l.name}`} onClick={() => setQuantity(l.id, l.quantity - 1)}>−</button>
                    <span className="w-7 text-center text-sm font-bold">{l.quantity}</span>
                    <button className="size-9 disabled:opacity-30" aria-label={`Increase ${l.name}`} disabled={l.quantity >= l.stock} onClick={() => setQuantity(l.id, l.quantity + 1)}>+</button>
                  </div>
                  <button className="text-sm font-medium text-danger hover:underline" onClick={() => setQuantity(l.id, 0)}>Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="panel space-y-3 md:sticky md:top-24">
        <h2 className="border-b border-line pb-3 text-lg font-bold">Price details</h2>
        <p className="flex justify-between text-sm"><span>Price (items: {cart.reduce((n, l) => n + l.quantity, 0)})</span><span>{money(total)}</span></p>
        <p className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{money(total)}</span></p>
        <Link href="/checkout" className="btn w-full">Checkout</Link>
        <Link href="/" className="link block text-center text-sm">Keep shopping</Link>
      </aside>
    </div>
  );
}
