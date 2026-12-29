"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, money, Order, PaymentConfig } from "@/lib/api";
import { payOnline } from "@/lib/razorpay";
import { useStore } from "@/components/store";

const fields = [
  ["fullName", "Full name", "name", 100],
  ["street", "Street address", "street-address", 300],
  ["city", "City", "address-level2", 100],
  ["postalCode", "PIN code", "postal-code", 12],
  ["phone", "Phone", "tel", 20],
] as const;

export default function Checkout() {
  const { ready, user, cart, clear, notify } = useStore();
  const router = useRouter();
  const [online, setOnline] = useState<boolean | null>(null);
  const [method, setMethod] = useState<"COD" | "ONLINE">("COD");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api<PaymentConfig>("/payments/config").then((c) => setOnline(c.enabled)).catch(() => setOnline(false)); }, []);

  if (!ready) return <p>Loading…</p>;
  if (!user) return <p><Link href="/login?next=/checkout" className="link">Sign in</Link> to check out.</p>;
  if (cart.length === 0 && !busy) return <p>Your cart is empty. <Link href="/" className="link">Browse products</Link></p>;

  const total = cart.reduce((n, l) => n + l.price * l.quantity, 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const address = Object.fromEntries(fields.map(([name]) => [name, form.get(name)]));
    let order: Order;
    try {
      order = await api<Order>("/orders", { method: "POST", body: { address, paymentMethod: method, items: cart.map((l) => ({ productId: l.id, quantity: l.quantity })) } });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      return;
    }
    // The order exists from here on, so a failed or closed payment is retried from My orders, not placed twice.
    clear();
    notify(`Order #${order.id} placed`);
    if (method === "ONLINE") {
      try {
        await payOnline(order, user!);
      } catch (err) {
        notify(`${(err as Error).message} You can pay from My orders.`);
      }
    }
    router.push("/orders");
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <h1 className="title !mb-0">Checkout</h1>
        <fieldset className="panel grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">Delivery address</legend>
          <h2 className="text-lg font-bold sm:col-span-2">Where should it go?</h2>
          {fields.map(([name, label, autoComplete, max]) => (
            <label key={name} className={`text-sm font-medium ${name === "street" || name === "fullName" ? "sm:col-span-2" : ""}`}>{label}
              <input className="input mt-1" name={name} autoComplete={autoComplete} maxLength={max} required />
            </label>
          ))}
        </fieldset>
        <fieldset className="panel space-y-3">
          <legend className="sr-only">Payment method</legend>
          <h2 className="text-lg font-bold">How will you pay?</h2>
          <label className="flex gap-3 rounded-2xl border-2 border-line p-4 font-semibold has-[:checked]:border-brand has-[:checked]:bg-brand/5"><input type="radio" name="method" className="accent-brand" checked={method === "COD"} onChange={() => setMethod("COD")} />Cash on delivery</label>
          <label className="flex gap-3 rounded-2xl border-2 border-line p-4 font-semibold has-[:checked]:border-brand has-[:checked]:bg-brand/5">
            <input type="radio" name="method" disabled={!online} checked={method === "ONLINE"} onChange={() => setMethod("ONLINE")} />
            <span className={online ? "" : "text-muted"}>Pay online with Razorpay (UPI, cards, net banking)
              {online === false && <span className="block text-sm">Not available yet: the store has not added its Razorpay keys.</span>}
            </span>
          </label>
        </fieldset>
      </div>
      <aside className="panel space-y-3 md:sticky md:top-24">
        <h2 className="text-xl font-bold">Your order</h2>
        <ul className="space-y-1 text-sm">
          {cart.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.quantity} × {l.name}</span><span>{money(l.price * l.quantity)}</span></li>)}
        </ul>
        <p className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{money(total)}</span></p>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Placing order…" : method === "ONLINE" ? "Place order and pay" : "Place order"}</button>
      </aside>
    </form>
  );
}
