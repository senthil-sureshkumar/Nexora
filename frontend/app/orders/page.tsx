"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, money, Order, paymentLabel } from "@/lib/api";
import { payOnline } from "@/lib/razorpay";
import { useStore } from "@/components/store";

const steps = ["PLACED", "SHIPPED", "DELIVERED"] as const;

export default function Orders() {
  const { ready, user } = useStore();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api<Order[]>("/orders").then(setOrders).catch((e) => setError(e.message)), []);
  useEffect(() => { if (user) load(); }, [user, load]);

  if (!ready) return <p>Loading…</p>;
  if (!user) return <p><Link href="/login?next=/orders" className="link">Sign in</Link> to see your orders.</p>;

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    }
    await load();
    setBusy(false);
  }

  return (
    <div className="max-w-3xl">
      <h1 className="title">My orders</h1>
      {error && <p role="alert" className="mb-4 text-danger">{error}</p>}
      {!orders && !error && <p>Loading your orders…</p>}
      {orders?.length === 0 && <p>You have not ordered anything yet. <Link href="/" className="link">Start shopping</Link></p>}
      <ul className="space-y-4">
        {orders?.map((o) => {
          const open = o.status === "PLACED" && o.paymentStatus === "DUE";
          const reached = steps.indexOf(o.status as (typeof steps)[number]);
          return (
            <li key={o.id} className="panel">
              <div className="flex justify-between gap-3 text-lg font-bold"><span>Order #{o.id}</span><span>{money(o.total)}</span></div>
              <p className="text-sm text-muted">{new Date(o.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}. {paymentLabel(o)}</p>
              <ul className="mt-3 text-sm">{o.items.map((i) => <li key={i.productId}>{i.quantity} × {i.name}</li>)}</ul>
              {o.status === "CANCELLED" ? <p className="mt-4 font-semibold text-danger">Cancelled</p> : (
                <ol className="mt-4 grid grid-cols-3 gap-1 text-sm" aria-label="Delivery progress">
                  {steps.map((s, i) => (
                    <li key={s} aria-current={i === reached ? "step" : undefined}
                      className={`border-t-4 pt-1 ${i <= reached ? "border-brand font-semibold" : "border-line text-muted"}`}>
                      {s.charAt(0) + s.slice(1).toLowerCase()}
                    </li>
                  ))}
                </ol>
              )}
              {open && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {o.paymentMethod === "ONLINE" && <button className="btn" disabled={busy} onClick={() => run(() => payOnline(o, user!))}>Pay now</button>}
                  <button className="btn-light" disabled={busy}
                    onClick={() => confirm(`Cancel order #${o.id}?`) && run(() => api(`/orders/${o.id}/cancel`, { method: "POST" }))}>Cancel order</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
