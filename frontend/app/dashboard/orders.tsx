import { useState } from "react";
import { api, money, Order, paymentLabel } from "@/lib/api";
import { useLoad } from "./use-load";

const nextSteps: Record<Order["status"], { to: Order["status"]; label: string }[]> = {
  PLACED: [{ to: "SHIPPED", label: "Mark shipped" }, { to: "CANCELLED", label: "Cancel order" }],
  SHIPPED: [{ to: "DELIVERED", label: "Mark delivered" }],
  DELIVERED: [],
  CANCELLED: [],
};

export function Orders() {
  const { data, error, run } = useLoad<Order[]>("/admin/orders");
  const [filter, setFilter] = useState("");
  const shown = data?.filter((o) => !filter || o.status === filter);

  return (
    <>
      <h1 className="title">Orders</h1>
      <select aria-label="Filter by status" className="input mb-4 max-w-52" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">All statuses</option>
        {Object.keys(nextSteps).map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
      </select>
      {error && <p role="alert" className="mb-3 text-danger">{error}</p>}
      {!data && !error && <p>Loading…</p>}
      {shown?.length === 0 && <p>No orders here.</p>}
      <ul className="space-y-3">
        {shown?.map((o) => {
          const unpaid = o.paymentMethod === "ONLINE" && o.paymentStatus === "DUE";
          return (
            <li key={o.id} className="panel text-sm">
              <div className="flex justify-between gap-3 text-base font-bold"><span>#{o.id} {o.address.fullName}</span><span>{money(o.total)}</span></div>
              <p className="text-muted">{o.customerEmail}, {o.address.phone}</p>
              <p className="text-muted">{o.address.street}, {o.address.city} {o.address.postalCode}</p>
              <p className="mt-2">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="mr-auto font-semibold">{o.status.charAt(0) + o.status.slice(1).toLowerCase()}. {paymentLabel(o)}</span>
                {nextSteps[o.status].map((s) => (
                  <button key={s.to} className="btn-light" disabled={unpaid && s.to === "SHIPPED"}
                    onClick={() => (s.to !== "CANCELLED" || confirm(`Cancel order #${o.id}?`)) && run(() => api(`/admin/orders/${o.id}/status`, { method: "PATCH", body: { status: s.to } }))}>
                    {s.label}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
