import { useState } from "react";
import { api, money, Product } from "@/lib/api";
import { useStore } from "@/components/store";
import { ProductImage } from "@/components/product-image";
import { useLoad } from "./use-load";

export function Products() {
  const { can } = useStore();
  const canEdit = can("PRODUCTS_MANAGE");
  const { data, error, run } = useLoad<Product[]>("/admin/products");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const current = editing === "new" ? null : editing;

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const body = { ...f, price: Number(f.price), stock: Number(f.stock), active: f.active === "on" };
    const saved = await run(() => current
      ? api(`/admin/products/${current.id}`, { method: "PUT", body })
      : api("/admin/products", { method: "POST", body }));
    if (saved) setEditing(null);
  }

  function saveStock(e: React.FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault();
    const stock = Number(new FormData(e.currentTarget).get("stock"));
    run(() => api(`/admin/products/${id}/stock`, { method: "PATCH", body: { stock } }));
  }

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h1 className="title">Products</h1>
        {canEdit && <button className="btn" onClick={() => setEditing("new")}>Add product</button>}
      </div>
      {error && <p role="alert" className="mb-3 text-danger">{error}</p>}
      {canEdit && editing && (
        <form key={current?.id ?? "new"} onSubmit={save} className="panel mb-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Name<input className="input mt-1" name="name" defaultValue={current?.name} required maxLength={200} /></label>
          <label className="text-sm">Category<input className="input mt-1" name="category" defaultValue={current?.category} required maxLength={100} /></label>
          <label className="text-sm">Price (₹)<input className="input mt-1" name="price" type="number" min="0.01" step="0.01" defaultValue={current?.price} required /></label>
          <label className="text-sm">Stock<input className="input mt-1" name="stock" type="number" min="0" step="1" defaultValue={current?.stock ?? 0} required /></label>
          <label className="text-sm sm:col-span-2">Image URL (optional)<input className="input mt-1" name="imageUrl" type="url" defaultValue={current?.imageUrl ?? ""} maxLength={1000} /></label>
          <label className="text-sm sm:col-span-2">Description<textarea className="input mt-1" name="description" defaultValue={current?.description} required maxLength={2000} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={current?.active ?? true} />Visible in the shop</label>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-light" onClick={() => setEditing(null)}>Close</button>
            <button className="btn">Save product</button>
          </div>
        </form>
      )}
      {!data && !error && <p>Loading…</p>}
      <ul className="space-y-2">
        {data?.map((p) => (
          <li key={p.id} className="panel flex flex-wrap items-center gap-3 !p-3 text-sm">
            <span className="w-12 overflow-hidden rounded-lg"><ProductImage product={p} /></span>
            <span className="mr-auto">
              <span className="block font-bold">{p.name}{!p.active && <span className="font-normal text-muted"> (hidden)</span>}</span>
              <span className="text-muted">{money(p.price)}</span>
            </span>
            <form onSubmit={(e) => saveStock(e, p.id)} className="flex items-center gap-2">
              <input key={p.stock} name="stock" type="number" min="0" required defaultValue={p.stock} aria-label={`Stock of ${p.name}`}
                className={`input !w-20 !px-3 ${p.stock <= 5 ? "!border-danger" : ""}`} />
              <button className="btn-light">Set stock</button>
            </form>
            {canEdit && <button className="btn-light" onClick={() => setEditing(p)}>Edit</button>}
            {canEdit && p.active && <button className="btn-light" onClick={() => run(() => api(`/admin/products/${p.id}`, { method: "DELETE" }))}>Hide</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
